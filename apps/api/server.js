const http = require('http');
const { Client } = require('pg');
const lab = require('./lab');
const port = process.env.PORT || 4000;
async function db(q, p) {
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  try { return await c.query(q, p); } finally { await c.end(); }
}
async function init() {
  if (!process.env.DATABASE_URL) return;
  await db('create table if not exists visits (id serial primary key, at timestamptz default now(), note text)');
}
const server = http.createServer(async (req, res) => {
  res.setHeader('content-type', 'application/json');
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname.startsWith('/lab/')) { const out = await lab(url.pathname, url); if (out) return res.end(JSON.stringify(out)); }
    if (url.pathname.endsWith('/health')) return res.end(JSON.stringify({ ok: true, app: 'api', version: 'api v1' }));
    if (url.pathname.endsWith('/db')) { await init();
      if (!process.env.DATABASE_URL) return res.end(JSON.stringify({ db: 'no DATABASE_URL' }));
      const note = url.searchParams.get('note');
      if (note) await db('insert into visits(note) values($1)', [note]);
      const r = await db('select count(*)::int n, current_database() d from visits');
      return res.end(JSON.stringify({ db: r.rows[0].d, visits: r.rows[0].n }));
    }
    res.end(JSON.stringify({ app: 'api', try: ['/health', '/db', '/db?note=x'] }));
  } catch (e) { res.statusCode = 500; res.end(JSON.stringify({ error: e.message })); }
});
const { WebSocketServer } = require('ws');
const wss = new WebSocketServer({ server, path: '/ws' });
wss.on('connection', ws => { ws.send('hello from api'); ws.on('message', m => ws.send('echo:' + m)); });
server.listen(port, () => { console.log('api listening on ' + port); init().catch(e => console.error('init', e.message)); });
