import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

function parseCookies(cookieHeader = '') {
  const out = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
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
      if (raw.length > 4 * 1024 * 1024) {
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
  const key = process.env.DESIGN_COPILOT_KEY || crypto.randomBytes(24).toString('hex');
  const requestedPort = Number(process.env.DESIGN_COPILOT_PORT || 0);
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

      const cookieHeaders =
        queryKey === key
          ? { 'Set-Cookie': `dc_key=${key}; HttpOnly; SameSite=Strict; Path=/` }
          : {};

      if (req.method === 'GET' && urlObj.pathname === '/') {
        const distHtmlPath = path.join(pluginRoot, 'ui/dist/studio.html');
        const html = fs.existsSync(distHtmlPath)
          ? fs.readFileSync(distHtmlPath, 'utf8')
          : '<!DOCTYPE html><html><body><h1>Design Copilot Studio</h1></body></html>';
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
          'Access-Control-Allow-Origin':
            req.headers.origin && isLoopbackOrigin(req.headers.origin)
              ? req.headers.origin
              : 'null',
        });
        const latest = await runtime.getCurrentBroadcastPayload();
        res.write(`data: ${JSON.stringify(latest)}\n\n`);
        sseClients.add(res);
        req.on('close', () => sseClients.delete(res));
        return;
      }

      const postRoutes = {
        '/api/mutate': (b) => runtime.appMutateBlueprint(b),
        '/api/prompt': (b) => runtime.appSubmitPrompt(b),
        '/api/new': (b) => runtime.appNewSession(b),
        '/api/lock': (b) => runtime.appLockDesign(b),
        '/api/veto': (b) => runtime.appConfirmVeto(b),
        '/api/veto/remove': (b) => runtime.appRemoveVeto(b),
      };

      if (req.method === 'POST' && postRoutes[urlObj.pathname]) {
        const body = await readJsonBody(req);
        const result = await postRoutes[urlObj.pathname](body);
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
    server.listen(requestedPort, '127.0.0.1', resolve);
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
