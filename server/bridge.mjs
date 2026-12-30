import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

function parseCookies(cookieHeader = '') {
  const out = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      out[k] = v;
    }
  }
  return out;
}

function isLoopbackOrigin(originHeader) {
  if (!originHeader) return true;
  return /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(originHeader);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 2 * 1024 * 1024) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

export async function startBridgeServer({ runtime, pluginRoot }) {
  const key = crypto.randomBytes(24).toString('hex');
  const sseClients = new Set();

  const server = http.createServer(async (req, res) => {
    try {
      const urlObj = new URL(req.url || '/', 'http://127.0.0.1');
      const queryKey = urlObj.searchParams.get('key');
      const cookies = parseCookies(req.headers.cookie || '');
      const authed = queryKey === key || cookies.dc_key === key;

      if (!authed) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Unauthorized: valid ?key= session token required' }));
        return;
      }

      if (req.method === 'POST' && !isLoopbackOrigin(req.headers.origin)) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Forbidden origin' }));
        return;
      }

      const cookieHeaders = queryKey === key
        ? { 'Set-Cookie': `dc_key=${key}; HttpOnly; SameSite=Strict; Path=/` }
        : {};

      if (req.method === 'GET' && urlObj.pathname === '/') {
        const distHtmlPath = path.join(pluginRoot, 'ui/dist/studio.html');
        const html = fs.existsSync(distHtmlPath)
          ? fs.readFileSync(distHtmlPath, 'utf8')
          : '<!DOCTYPE html><html><body><h1>Design Copilot Studio</h1><p>Run npm run build:ui to build studio.html.</p></body></html>';
        res.writeHead(200, {
          ...cookieHeaders,
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        res.end(html);
        return;
      }

      if (req.method === 'GET' && urlObj.pathname === '/api/session') {
        const sessionId = urlObj.searchParams.get('sessionId') || undefined;
        const result = await runtime.appGetSession({ sessionId });
        res.writeHead(200, {
          ...cookieHeaders,
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        res.end(JSON.stringify(result.structuredContent));
        return;
      }

      if (req.method === 'GET' && urlObj.pathname === '/api/events') {
        res.writeHead(200, {
          ...cookieHeaders,
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
          'Access-Control-Allow-Origin': req.headers.origin && isLoopbackOrigin(req.headers.origin) ? req.headers.origin : 'null',
        });
        const latest = await runtime.getCurrentBroadcastPayload();
        res.write(`data: ${JSON.stringify(latest)}\n\n`);
        sseClients.add(res);
        req.on('close', () => sseClients.delete(res));
        return;
      }

      if (req.method === 'POST' && urlObj.pathname === '/api/update') {
        const body = await readJsonBody(req);
        const result = await runtime.appUpdateDials(body);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(result.structuredContent));
        return;
      }

      if (req.method === 'POST' && urlObj.pathname === '/api/lock') {
        const body = await readJsonBody(req);
        const result = await runtime.appLockDesign(body);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(result.structuredContent));
        return;
      }

      if (req.method === 'POST' && urlObj.pathname === '/api/veto') {
        const body = await readJsonBody(req);
        const result = await runtime.appConfirmVeto(body);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(result.structuredContent));
        return;
      }

      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not found' }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;

  return {
    port,
    key,
    previewUrl: `http://127.0.0.1:${port}/?key=${key}`,
    sseUrl: `http://127.0.0.1:${port}/api/events?key=${key}`,
    broadcast(payload) {
      const msg = `data: ${JSON.stringify(payload)}\n\n`;
      for (const client of sseClients) {
        try {
          client.write(msg);
        } catch {
          sseClients.delete(client);
        }
      }
    },
    close() {
      for (const client of sseClients) {
        try {
          client.end();
        } catch {}
      }
      sseClients.clear();
      return new Promise((resolve) => server.close(() => resolve()));
    },
  };
}
