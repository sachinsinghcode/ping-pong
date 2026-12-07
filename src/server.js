import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
});

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function resolveSafePath(rootDir, requestPath) {
  const normalized = requestPath === '/' ? '/index.html' : requestPath;
  let decoded;
  try {
    decoded = decodeURIComponent(normalized);
  } catch {
    return null;
  }

  const relativePath = decoded.replace(/^\/+/, '');
  const resolvedRoot = path.resolve(rootDir);
  const fullPath = path.resolve(resolvedRoot, relativePath);

  if (fullPath !== resolvedRoot && !fullPath.startsWith(`${resolvedRoot}${path.sep}`)) {
    return null;
  }

  return fullPath;
}

/**
 * Create the HTTP server for the Ping Pong web application.
 */
export function createAppServer({ publicDir = DEFAULT_PUBLIC_DIR } = {}) {
  const resolvedPublicDir = path.resolve(publicDir);

  return createServer(async (req, res) => {
    const method = req.method ?? 'GET';
    if (method !== 'GET' && method !== 'HEAD') {
      sendJson(res, 405, { error: 'Method Not Allowed' });
      return;
    }

    const requestUrl = new URL(req.url ?? '/', 'http://localhost');

    if (requestUrl.pathname === '/health' || requestUrl.pathname === '/healthz') {
      sendJson(res, 200, {
        status: 'ok',
        node: process.version,
        uptime: Math.floor(process.uptime()),
      });
      return;
    }

    const filePath = resolveSafePath(resolvedPublicDir, requestUrl.pathname);
    if (!filePath) {
      sendJson(res, 403, { error: 'Forbidden' });
      return;
    }

    try {
      const fileStat = await stat(filePath);
      if (!fileStat.isFile()) {
        sendJson(res, 404, { error: 'Not Found' });
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';
      const data = await readFile(filePath);

      res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': data.length,
        'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=300',
      });

      if (method === 'HEAD') {
        res.end();
        return;
      }
      res.end(data);
    } catch (error) {
      if (error && error.code === 'ENOENT') {
        sendJson(res, 404, { error: 'Not Found' });
        return;
      }
      sendJson(res, 500, { error: 'Internal Server Error' });
    }
  });
}

function startServer() {
  const port = Number.parseInt(process.env.PORT ?? '8080', 10);
  const host = process.env.HOST ?? '0.0.0.0';
  const server = createAppServer();

  server.listen(port, host, () => {
    console.log(`Ping Pong server listening on http://${host}:${port} (Node ${process.version})`);
  });

  const shutdown = (signal) => {
    console.log(`Received ${signal}, shutting down gracefully...`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  startServer();
}
