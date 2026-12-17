import http from 'node:http';
import pg from 'pg';
import { sum } from './sum.js';

const port = process.env.PORT || 8080;

const pool = new pg.Pool({
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 3000,
});

http.createServer(async (req, res) => {
  if (req.url === '/db') {
    try {
      const { rows } = await pool.query('select now() as now, current_database() as db');
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end(`db ok · ${rows[0].db} · ${rows[0].now.toISOString()}\n`);
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end(`db FAIL · ${e.message}\n`);
    }
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end(`ci-basics ok · 2+3=${sum(2, 3)} · sha=${process.env.GIT_SHA ?? 'dev'} · msg=${process.env.APP_MESSAGE ?? 'unset'}\n`);
}).listen(port, () => console.log(`listening on ${port}`));