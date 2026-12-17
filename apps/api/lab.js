// Lab endpoints for docs tests (17 Dec 2026)
const { createConfigClient, getOidcToken } = require('@fyio/buildfyio-sdk');
let cfg;
function b64json(s) { try { return JSON.parse(Buffer.from(s.split('.')[1], 'base64url').toString()); } catch { return null; } }
module.exports = async function lab(path, url) {
  const env = process.env;
  if (path === '/lab/env') {
    const names = Object.keys(env).filter(k => /^(BUILDFYIO_|OTEL_|S3_|DATABASE_URL|LAB_|NODE_ENV|PORT$)/.test(k)).sort();
    if (env.LAB_SECRET) console.log('lab secret value is ' + env.LAB_SECRET);   // masking test
    return { node: process.version, names, labScope: env.LAB_SCOPE || null };
  }
  if (path === '/lab/config') {
    cfg = cfg || createConfigClient();
    const user = url.searchParams.get('user') || 'anon';
    return { banner: await cfg.get('banner', 'default'), newCheckout: await cfg.isEnabled('new-checkout', user), user };
  }
  if (path === '/lab/oidc') {
    const { token } = await getOidcToken({ audience: url.searchParams.get('aud') || 'sts.amazonaws.com' });
    const c = b64json(token);
    return { claims: c, tokenLength: token.length };
  }
  if (path === '/lab/ai') {
    const base = env.BUILDFYIO_AI_GATEWAY_URL, key = env.BUILDFYIO_AI_GATEWAY_KEY;
    if (!base) return { error: 'no BUILDFYIO_AI_GATEWAY_URL' };
    const h = { authorization: 'Bearer ' + key, 'content-type': 'application/json' };
    const models = await fetch(base.replace(/\/$/, '') + '/models', { headers: h }).then(async r => [r.status, (await r.text()).slice(0, 300)]);
    const chat = await fetch(base.replace(/\/$/, '') + '/chat/completions', { method: 'POST', headers: h,
      body: JSON.stringify({ model: url.searchParams.get('model') || 'openai/gpt-4o-mini', messages: [{ role: 'user', content: 'Say OK' }] }) })
      .then(async r => [r.status, (await r.text()).slice(0, 400)]);
    return { base: base.replace(/\/\/[^/]+/, '//<host>'), models, chat };
  }
  if (path === '/lab/trace') {
    const ep = env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT;
    if (!ep) return { error: 'no OTEL_EXPORTER_OTLP_TRACES_ENDPOINT' };
    const hdrs = { 'content-type': 'application/json' };
    for (const kv of (env.OTEL_EXPORTER_OTLP_TRACES_HEADERS || env.OTEL_EXPORTER_OTLP_HEADERS || '').split(',').filter(Boolean)) {
      const i = kv.indexOf('='); hdrs[decodeURIComponent(kv.slice(0, i).trim())] = decodeURIComponent(kv.slice(i + 1).trim());
    }
    const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
    const traceId = hex(16), now = BigInt(Date.now()) * 1000000n;
    const span = (id, parent, name, startMs, endMs) => ({ traceId, spanId: id, parentSpanId: parent, name, kind: 2,
      startTimeUnixNano: String(now + BigInt(startMs) * 1000000n), endTimeUnixNano: String(now + BigInt(endMs) * 1000000n),
      attributes: [{ key: 'lab', value: { stringValue: '17-12' } }] });
    const root = hex(8), child = hex(8);
    const body = { resourceSpans: [{ resource: { attributes: [{ key: 'service.name', value: { stringValue: env.OTEL_SERVICE_NAME || 'api' } }] },
      scopeSpans: [{ scope: { name: 'lab17' }, spans: [span(root, '', 'GET /lab/trace', 0, 120), span(child, root, 'db.query', 10, 90)] }] }] };
    const r = await fetch(ep, { method: 'POST', headers: hdrs, body: JSON.stringify(body) });
    return { traceId, status: r.status, resp: (await r.text()).slice(0, 200), headersSet: Object.keys(hdrs) };
  }
  return null;
};
