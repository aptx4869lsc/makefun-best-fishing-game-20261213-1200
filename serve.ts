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
  '.svg': 'image/svg+xml',
};

createServer((req, res) => {
  const url = decodeURIComponent(req.url ?? '/');
  const path = normalize(join(root, url));
  if (!path.startsWith(root + sep) && path !== root) {
    res.writeHead(403).end('forbidden');
    return;
  }
  try {
    const st = statSync(path);
    if (st.isDirectory()) {
      const index = join(path, 'index.html');
      statSync(index);
      serve(index, res);
    } else {
      serve(path, res);
    }
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(port, () => {
  console.log(`Reel Debt served at http://localhost:${port}`);
});

function serve(path: string, res: import('node:http').ServerResponse) {
  const type = types[extname(path)] ?? 'application/octet-stream';
  res.writeHead(200, { 'content-type': type });
  createReadStream(path).pipe(res);
}
