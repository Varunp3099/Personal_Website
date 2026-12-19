import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || '0.0.0.0';
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'portfolio.json');

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, PUT, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    ...CORS_HEADERS,
  });
  res.end(JSON.stringify(payload));
}

async function readBody(req) {
  const chunks = [];
  let totalBytes = 0;
  const MAX_BYTES = 10 * 1024 * 1024; // 10MB limit (supports base64 images)

  for await (const chunk of req) {
    totalBytes += chunk.length;
    if (totalBytes > MAX_BYTES) {
      throw new Error('Payload too large');
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

async function readStoredPortfolio() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      return null;
    }
    throw err;
  }
}

async function writeStoredPortfolio(data) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const payload = {
    ...data,
    lastUpdated: new Date().toISOString(),
  };
  const tempFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(payload, null, 2), 'utf8');
  await fs.rename(tempFile, DATA_FILE);
  return payload;
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, CORS_HEADERS);
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  try {
    if (req.method === 'GET' && url.pathname === '/api/health') {
      sendJson(res, 200, { ok: true, timestamp: new Date().toISOString() });
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/portfolio') {
      const data = await readStoredPortfolio();
      if (!data) {
        sendJson(res, 200, { exists: false, data: null });
        return;
      }
      sendJson(res, 200, { exists: true, data });
      return;
    }

    if (req.method === 'PUT' && url.pathname === '/api/portfolio') {
      const body = await readBody(req);
      if (!body || typeof body !== 'object' || !body.siteContent || !Array.isArray(body.projects)) {
        sendJson(res, 400, {
          ok: false,
          error: 'Invalid portfolio payload: siteContent and projects are required.',
        });
        return;
      }
      const saved = await writeStoredPortfolio(body);
      sendJson(res, 200, { ok: true, data: saved });
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/messages') {
      const body = await readBody(req);
      const { message, fallbackData } = body || {};
      if (!message || !message.name || !message.email || !message.message) {
        sendJson(res, 400, { ok: false, error: 'Invalid contact message payload.' });
        return;
      }

      const existing = (await readStoredPortfolio()) || fallbackData;
      if (!existing) {
        sendJson(res, 400, {
          ok: false,
          error: 'Portfolio store is not initialized yet.',
        });
        return;
      }

      const existingMessages = Array.isArray(existing.messages) ? existing.messages : [];
      const updated = await writeStoredPortfolio({
        ...existing,
        messages: [message, ...existingMessages],
      });
      sendJson(res, 201, { ok: true, data: updated });
      return;
    }

    sendJson(res, 404, { ok: false, error: 'Not found' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    const status = message === 'Payload too large' ? 413 : 500;
    sendJson(res, status, { ok: false, error: message });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Portfolio API server listening on http://localhost:${PORT}`);
});
