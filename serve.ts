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

createServer((req, res) => {
  const url = normalize(join(root, decodeURIComponent(req.url ?? '/')));
  if (!url.startsWith(root + sep) && url !== root) {
    res.writeHead(403).end('forbidden');
    return;
  }
  createReadStream(url).on('open', () => {
    res.writeHead(200, { 'Content-Type': types[extname(url)] ?? 'application/octet-stream' });
    createReadStream(url).pipe(res);
  }).on('error', () => {
    res.writeHead(404).end('not found');
  });
}).listen(port, () => {
  console.log(`Reel Debt running at http://localhost:${port}`);
});
