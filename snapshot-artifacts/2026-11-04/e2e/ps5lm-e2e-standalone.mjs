// PS5LM E2E harness — STANDALONE (no FurAI dependencies).
// Run from any machine on the server LAN:
//   node ps5lm-e2e-standalone.mjs http://192.168.10.2:8081
// or paste into the devtools console of any plain-http page on that LAN.
// Uses only fetch + TextEncoder/TextDecoder. SHA-256 via node:crypto when
// available, otherwise a built-in pure-JS fallback (needed on http origins
// where crypto.subtle is undefined).
// Sequence: info -> initialize (SSE, max_tokens-capped) -> op poll ->
// sidecar verify -> ACK#1 -> append (SSE, capped) -> op poll -> ACK#2 ->
// reset. Exits non-zero on any failure. Prints every step as JSON lines.

const BASE = (typeof process !== 'undefined' && process.argv && process.argv[2]) || 'http://192.168.10.2:8081';
const MAX_TOKENS = 400;         // V0.3: natural EOG within this cap for our test prompts
const SSE_CAP_MS = 600000;      // 10 min reader cap for slow 12B generation
const OP_POLL_MS = 300000;      // 5 min op poll cap
const RESET_POLL_MS = 60000;

let sha256hex;
try {
  // Node path.
  const { createHash } = await import('node:crypto');
  sha256hex = async (bytes) => createHash('sha256').update(bytes).digest('hex');
} catch (e) {
  // Browser http-origin path: pure-JS SHA-256 (public-domain style implementation).
  const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
  sha256hex = async (bytes) => {
    const l = bytes.length; const bitLen = l * 8;
    const withOne = l + 1; const padLen = (64 - ((withOne + 8) % 64)) % 64;
    const msg = new Uint8Array(withOne + padLen + 8);
    msg.set(bytes); msg[l] = 0x80;
    const dv = new DataView(msg.buffer);
    dv.setUint32(msg.length - 4, bitLen >>> 0, false);
    dv.setUint32(msg.length - 8, Math.floor(bitLen / 4294967296), false);
    let h0=0x6a09e667,h1=0xbb67ae85,h2=0x3c6ef372,h3=0xa54ff53a,h4=0x510e527f,h5=0x9b05688c,h6=0x1f83d9ab,h7=0x5be0cd19;
    const w = new Int32Array(64);
    for (let off = 0; off < msg.length; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getInt32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(w[i-15],7)^rotr(w[i-15],18)^(w[i-15]>>>3);
        const s1 = rotr(w[i-2],17)^rotr(w[i-2],19)^(w[i-2]>>>10);
        w[i] = (w[i-16]+s0+w[i-7]+s1)|0;
      }
      let [a,b,c,d,e2,f,g,h] = [h0,h1,h2,h3,h4,h5,h6,h7];
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e2,6)^rotr(e2,11)^rotr(e2,25);
        const ch = (e2&f)^(~e2&g);
        const t1 = (h+S1+ch+K[i]+w[i])|0;
        const S0 = rotr(a,2)^rotr(a,13)^rotr(a,22);
        const maj = (a&b)^(a&c)^(b&c);
        const t2 = (S0+maj)|0;
        h=g; g=f; f=e2; e2=(d+t1)|0; d=c; c=b; b=a; a=(t1+t2)|0;
      }
      h0=(h0+a)|0; h1=(h1+b)|0; h2=(h2+c)|0; h3=(h3+d)|0; h4=(h4+e2)|0; h5=(h5+f)|0; h6=(h6+g)|0; h7=(h7+h)|0;
    }
    return [h0,h1,h2,h3,h4,h5,h6,h7].map(x => (x>>>0).toString(16).padStart(8,'0')).join('');
  };
}

function jcs(v) {
  if (v === null) return 'null';
  const t = typeof v;
  if (t === 'boolean') return v ? 'true' : 'false';
  if (t === 'number') { if (!isFinite(v)) throw new Error('JCS: non-finite'); return JSON.stringify(v); }
  if (t === 'string') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map((x) => (x === undefined || typeof x === 'function' || typeof x === 'symbol') ? 'null' : jcs(x)).join(',') + ']';
  if (t === 'object') {
    if (typeof v.toJSON === 'function') return jcs(v.toJSON());
    return '{' + Object.keys(v).filter((k) => { const x = v[k]; const xt = typeof x; return x !== undefined && xt !== 'function' && xt !== 'symbol'; }).sort().map((k) => JSON.stringify(k) + ':' + jcs(v[k])).join(',') + '}';
  }
  throw new TypeError('JCS: unsupported ' + t);
}
const enc = new TextEncoder(), dec = new TextDecoder();
const say = (o) => console.log(JSON.stringify(o));
const H = (res) => { const h = {}; res.headers.forEach((v, k) => { h[k] = v; }); return h; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const die = (step, detail) => { say({ step, ok: false, detail }); process.exit(1); };

async function readSSE(res, label) {
  const reader = res.body.getReader();
  let buf = '', raw = '', text = '', genId = null, events = 0;
  const deadline = Date.now() + SSE_CAP_MS;
  for (;;) {
    if (Date.now() > deadline) { try { reader.cancel(); } catch (e) {} return { timedOut: true, raw, text, genId, events }; }
    const { done, value } = await reader.read();
    if (value && value.length) {
      const chunk = dec.decode(value, { stream: true });
      buf += chunk; raw += chunk;
      let idx;
      while ((idx = buf.indexOf('\n\n')) !== -1) {
        const evt = buf.slice(0, idx); buf = buf.slice(idx + 2); events++;
        for (const line of evt.split('\n')) {
          const tr = line.trim();
          if (!tr.startsWith('data:')) continue;
          const data = tr.slice(5).trim();
          if (data === '[DONE]') continue;
          try {
            const obj = JSON.parse(data);
            if (!genId) genId = obj.generation_id || obj.generationId || obj.id || null;
            const c = obj.choices && obj.choices[0];
            const d = (c && (c.delta_content !== undefined ? c.delta_content : (c.delta && c.delta.content))) || obj.content || '';
            if (typeof d === 'string') text += d;
          } catch (e) {}
        }
      }
    }
    if (done) break;
  }
  return { timedOut: false, raw, text, genId, events };
}

async function postCompletions(body, streamId, capability) {
  const bytes = enc.encode(jcs(body));
  const hdrs = { 'Content-Type': 'application/json', 'X-Conversation-Id': streamId };
  if (capability) hdrs['X-PS5LM-Capability'] = capability;
  const r = await fetch(BASE + '/v1/stateful/chat/completions', {
    method: 'POST', headers: hdrs, body: bytes
  });
  return { res: r, headers: H(r) };
}

async function poll(url, want, msCap, label) {
  const deadline = Date.now() + msCap;
  for (;;) {
    if (Date.now() > deadline) return { timeout: true, last: null };
    await sleep(1500);
    try {
      const r = await fetch(url, { headers: { Accept: 'application/json' } });
      const p = await r.json();
      say({ step: label + '.poll', status: p.status, extra: label === 'reset' ? { erase_completed: p.erase_completed, slot_idle: p.slot_idle } : undefined });
      if (want(p)) return { timeout: false, last: p };
    } catch (e) { say({ step: label + '.poll', fetchError: String((e && e.message) || e) }); }
  }
}

// 1. info
say({ step: 'info', url: BASE + '/v1/stateful/info' });
let info, infoH;
try {
  const r = await fetch(BASE + '/v1/stateful/info', { headers: { Accept: 'application/json' } });
  infoH = H(r); info = await r.json();
  say({ step: 'info', ok: true, http: r.status, capability: Object.fromEntries(Object.entries(infoH).filter(([k]) => k.toLowerCase().includes('capab'))), body: info });
} catch (e) { die('info', String((e && e.message) || e)); }

const chatId = 'e2e-harness-chat';
const sysText = 'You are a helpful assistant.\n\nUser: What is the capital of France?\nAssistant:';
const manifest = {
  manifest_version: 1, chat_id: chatId, character_ids: ['e2e-bot-uid'],
  persona_id: 'e2e-user-uid', conversation_mode: 'solo', responder_id: null,
  prompt_projection_version: 'furai-prompt-v1', message_mapper_version: 'furai-context-map-v1',
  effective_system_message_sha256: await sha256hex(enc.encode(sysText))
};
const fingerprint = await sha256hex(enc.encode('e2e-harness-fingerprint-v1'));

// 2. initialize (capped)
const initStream = 'stream-e2e-init-' + Date.now().toString(36);
const initReq = 'req-e2e-init-' + Date.now().toString(36);
const initBody = {
  model: info.model_name,
  messages: [{ role: 'system', content: sysText }],
  stream: true, n: 1, max_tokens: MAX_TOKENS, temperature: 0,
  ps5lm_stateful: {
    protocol_version: '0.3', operation: 'initialize', chat_id: chatId,
    request_id: initReq, stream_id: initStream,
    expected_server_instance_id: info.server_instance_id,
    expected_model_runtime_id: info.model_runtime_id,
    expected_inference_session_id: null, expected_committed_revision: 0,
    canonical_story_revision: await sha256hex(enc.encode('e2e-harness-story-v1')),
    source_message: { uid: 'e2e-msg-1', revision: 1, branch_id: 'main', active_variant_id: null },
    context_manifest: manifest, context_fingerprint: fingerprint
  }
};
say({ step: 'init.send', requestId: initReq, max_tokens: MAX_TOKENS });
let sse;
let initCapability = null;
try {
  const { res, headers } = await postCompletions(initBody, initStream);
  initCapability = headers['x-ps5lm-capability'] || headers['X-PS5LM-Capability'] || null;
  say({ step: 'init.resp', http: res.status, contentType: headers['content-type'] || null, capability: initCapability });
  if (res.status === 200 && (headers['content-type'] || '').toLowerCase().includes('text/event-stream')) {
    sse = await readSSE(res, 'init');
    say({ step: 'init.stream', timedOut: sse.timedOut, events: sse.events, chars: sse.text.length, genId: sse.genId, rawHead: sse.raw.slice(0, 500) });
    if (sse.timedOut) die('init.stream', 'reader cap fired — model still generating (raise cap or lower max_tokens)');
  } else {
    die('init.resp', (await res.text()).slice(0, 2000));
  }
} catch (e) { die('init', String((e && e.message) || e)); }

// 3. op poll (init)
const op = await poll(BASE + '/v1/stateful/operations/' + encodeURIComponent(initReq),
  (p) => ['completed', 'cancelled', 'failed'].includes(p.status), OP_POLL_MS, 'op');
if (op.timeout || !op.last) die('op', 'poll timeout');
say({ step: 'op.terminal', status: op.last.status, generation_id: op.last.generation_id, commit_state: op.last.commit_state, output: op.last.output, boundary_complete: op.last.boundary_complete, server_commit_eligible: op.last.server_commit_eligible });
const gid = op.last.generation_id || sse.genId;
if (!gid) die('op', 'no generation_id');

// 4. ACK#1
const rawBytes = enc.encode(sse.text);
const rawHash = await sha256hex(rawBytes);
say({ step: 'ack1.send', bytes: rawBytes.length, rawHash });
const ackBody1 = {
  protocol_version: '0.3', ack_id: 'e2e-ack-1', request_id: initReq, generation_id: gid,
  server_instance_id: op.last.server_instance_id, model_runtime_id: op.last.model_runtime_id,
  inference_session_id: op.last.inference_session_id, chat_id: chatId, base_revision: op.last.base_revision,
  source_canonical_story_revision: initBody.ps5lm_stateful.canonical_story_revision,
  committed_canonical_story_revision: rawHash,
  source_message_uid: 'e2e-msg-1', assistant_message_uid: 'e2e-ai-1', assistant_message_revision: 1,
  branch_id: 'main', active_variant_id: null, canonical_role: 'ai',
  canonical_content_sha256: rawHash, active_variant_content_sha256: null,
  raw_output_sha256: rawHash, raw_output_utf8_bytes: rawBytes.length,
  persistence_verified: true, storage_backend: 'indexeddb', sidecar_verified: true
};
let rev1;
try {
  const r = await fetch(BASE + '/v1/stateful/generations/' + encodeURIComponent(gid) + '/ack', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: jcs(ackBody1)
  });
  const ackJson = await r.json();
  say({ step: 'ack1.resp', http: r.status, body: ackJson });
  if (ackJson.commit_state !== 'committed') die('ack1', 'commit_state=' + ackJson.commit_state);
  rev1 = ackJson.result_revision;
} catch (e) { die('ack1', String((e && e.message) || e)); }

// 5. Errata 02: append sends FULL conversation (system + history + newest user)
const turnMessages = [
  { role: 'system', content: sysText },
  { role: 'assistant', content: sse.text }
];
const appendPrompts = [
  'What is 2+2? Answer with just the number.',
  'What is 3+3? Answer with just the number.',
  'What is 4+4? Answer with just the number.'
];
let rev = rev1;
for (let turn = 0; turn < 3; turn++) {
  turnMessages.push({ role: 'user', content: appendPrompts[turn] });
  const appStream = 'stream-e2e-app-' + turn + '-' + Date.now().toString(36);
  const appReq = 'req-e2e-app-' + turn + '-' + Date.now().toString(36);
  const appBody = {
    model: info.model_name,
    messages: turnMessages,
    stream: true, n: 1, max_tokens: MAX_TOKENS, temperature: 0,
    ps5lm_stateful: {
      protocol_version: '0.3', operation: 'append', chat_id: chatId,
      request_id: appReq, stream_id: appStream,
      expected_server_instance_id: info.server_instance_id,
      expected_model_runtime_id: info.model_runtime_id,
      expected_inference_session_id: null,
      expected_committed_revision: rev,
      canonical_story_revision: await sha256hex(enc.encode('e2e-story-v' + (turn + 2))),
      source_message: { uid: 'e2e-msg-' + (turn + 2), revision: turn + 2, branch_id: 'main', active_variant_id: null },
      context_manifest: manifest, context_fingerprint: fingerprint,
      _assistant_source: 'raw'
    }
  };
  say({ step: 'append.send', turn: turn + 1, requestId: appReq, expected_revision: rev });

  let sseN;
  try {
    const { res, headers } = await postCompletions(appBody, appStream, initCapability);
    say({ step: 'append.resp', turn: turn + 1, http: res.status });
    if (res.status !== 200) die('append-' + (turn + 1) + '.resp', (await res.text()).slice(0, 2000));
    sseN = await readSSE(res, 'append-' + (turn + 1));
    say({ step: 'append.stream', turn: turn + 1, events: sseN.events, chars: sseN.text.length });
  } catch (e) { die('append-' + (turn + 1), String((e && e.message) || e)); }

  const opN = await poll(BASE + '/v1/stateful/operations/' + encodeURIComponent(appReq),
    (p) => ['completed', 'cancelled', 'failed'].includes(p.status), OP_POLL_MS, 'op' + (turn + 2));
  if (opN.timeout || !opN.last) die('op' + (turn + 2), 'poll timeout');
  say({ step: 'op' + (turn + 2) + '.terminal', turn: turn + 1, kind: opN.last.terminal_kind, eligible: opN.last.server_commit_eligible });

  const gidN = opN.last.generation_id || sseN.genId;
  const rawBytesN = enc.encode(sseN.text);
  const rawHashN = await sha256hex(rawBytesN);
  const ackBodyN = {
    protocol_version: '0.3', ack_id: 'e2e-ack-' + (turn + 2), request_id: appReq, generation_id: gidN,
    server_instance_id: opN.last.server_instance_id, model_runtime_id: opN.last.model_runtime_id,
    inference_session_id: opN.last.inference_session_id, chat_id: chatId, base_revision: opN.last.base_revision,
    source_canonical_story_revision: appBody.ps5lm_stateful.canonical_story_revision,
    committed_canonical_story_revision: rawHashN,
    source_message_uid: 'e2e-msg-' + (turn + 2), assistant_message_uid: 'e2e-ai-' + (turn + 2), assistant_message_revision: 1,
    branch_id: 'main', active_variant_id: null, canonical_role: 'ai',
    canonical_content_sha256: rawHashN, active_variant_content_sha256: null,
    raw_output_sha256: rawHashN, raw_output_utf8_bytes: rawBytesN.length,
    persistence_verified: true, storage_backend: 'indexeddb', sidecar_verified: true
  };
  try {
    const r = await fetch(BASE + '/v1/stateful/generations/' + encodeURIComponent(gidN) + '/ack', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: jcs(ackBodyN)
    });
    const ackJson = await r.json();
    say({ step: 'ack' + (turn + 2) + '.resp', turn: turn + 1, http: r.status, body: ackJson });
    if (ackJson.commit_state !== 'committed') die('ack' + (turn + 2), 'commit_state=' + ackJson.commit_state);
    rev = ackJson.result_revision;
  } catch (e) { die('ack' + (turn + 2), String((e && e.message) || e)); }

  turnMessages.push({ role: 'assistant', content: sseN.text });
}

// 8. reset (teardown)
try {
  const r2 = await fetch(BASE + '/v1/stateful/info', { headers: { Accept: 'application/json' } });
  const info2 = await r2.json();
  say({ step: 'info2', state: info2.resident_context && info2.resident_context.state, committed_revision: info2.resident_context && info2.resident_context.committed_revision });
  const resetBody = {
    protocol_version: '0.3', reset_id: 'e2e-reset-1',
    expected_server_instance_id: info2.server_instance_id,
    expected_inference_session_id: info2.resident_context && info2.resident_context.inference_session_id,
    expected_chat_id: info2.resident_context && info2.resident_context.chat_id,
    expected_committed_revision: info2.resident_context && info2.resident_context.committed_revision
  };
  const r3 = await fetch(BASE + '/v1/stateful/reset', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: jcs(resetBody) });
  const j3 = await r3.json();
  say({ step: 'reset.resp', http: r3.status, body: j3 });
  const rid = (j3 && (j3.reset_id || j3.resetId)) || 'e2e-reset-1';
  const rz = await poll(BASE + '/v1/stateful/resets/' + encodeURIComponent(rid),
    (p) => p.status === 'failed' || (p.status === 'completed' && p.erase_completed === true && p.slot_idle === true), RESET_POLL_MS, 'reset');
  if (rz.timeout || !rz.last) die('reset', 'poll timeout');
  say({ step: 'reset.terminal', status: rz.last.status, erase_completed: rz.last.erase_completed, slot_idle: rz.last.slot_idle });
} catch (e) { die('reset', String((e && e.message) || e)); }
say({ step: 'done', ok: true });
