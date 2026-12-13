import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const port = portIndex >= 0 ? Number(args[portIndex + 1]) : 8080;

const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

const server = createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
  const rel = normalize(urlPath).replace(/^([/\\])+/, '');
  const abs = join(root, rel);
  if (!abs.startsWith(root + sep)) { res.writeHead(403); res.end(); return; }
  statSync(abs);
  res.writeHead(200, { 'Content-Type': types[extname(abs)] ?? 'application/octet-stream' });
  createReadStream(abs).pipe(res);
});

server.listen(port, () => console.log(`http://localhost:${port}`));
