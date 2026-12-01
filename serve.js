// Zero-dependency static file server. Runs locally AND on Render:
//   node serve.js            -> http://localhost:8080
//   PORT=3000 node serve.js
// Render sets PORT for you and requires binding to 0.0.0.0. In Stage 5 this same process also
// hosts the WebSocket game server, so one Render web service covers everything.
import { createServer } from 'node:http';
import { createAccounts } from './accounts.js';
import { attachRooms } from './rooms.js';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)));
const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || '0.0.0.0';

// Only these paths are public (keeps package.json, tools/, render.yaml etc. private).
const PUBLIC = ['/index.html'];

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.glb': 'model/gltf-binary',
};

const accounts = createAccounts();
const server = createServer(async (req, res) => {
  try {
    let urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);

    if (await accounts(req,res,urlPath)) return;
    if (urlPath === '/healthz') { // Render health check
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      return res.end('ok');
    }
    if (urlPath === '/') urlPath = '/index.html';
    urlPath = normalize(urlPath);
    if (urlPath.includes('\\')) throw new Error('forbidden');
    if (!PUBLIC.some((p) => urlPath === p || (p.endsWith('/') && urlPath.startsWith(p)))) throw new Error('not public');

    const filePath = join(ROOT, normalize(urlPath));
    if (!filePath.startsWith(ROOT + sep)) throw new Error('forbidden');
    const s = await stat(filePath);
    if (!s.isFile()) throw new Error('not a file');
    const data = await readFile(filePath);
    res.writeHead(200, {
      'Content-Type': TYPES[extname(filePath)] || 'application/octet-stream',
      'Cache-Control': process.env.NODE_ENV === 'production' ? 'public, max-age=300' : 'no-cache',
    });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
  }
});

const closeRooms = attachRooms(server);
server.listen(PORT, HOST, () => console.log(`Jiggle Jam listening on http://${HOST}:${PORT}`));

// Render sends SIGTERM on deploys; close cleanly.
process.on('SIGTERM', () => { closeRooms(); server.close(() => process.exit(0)); });
