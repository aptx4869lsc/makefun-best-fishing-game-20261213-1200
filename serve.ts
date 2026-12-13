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
};

createServer((req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${port}`);
  const rel = normalize(decodeURIComponent(url.pathname));
  if (rel.startsWith('..') || rel.includes(`${sep}..`)) {
    res.writeHead(403).end('forbidden');
    return;
  }
  const file = join(root, rel);
  try {
    if (statSync(file).isDirectory()) {
      serve(file + '/index.html', res);
      return;
    }
    serve(file, res);
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(port, () => {
  console.log(`Reel Debt serving on http://localhost:${port}`);
});

function serve(file: string, res: import('node:http').ServerResponse) {
  const ext = extname(file);
  res.writeHead(200, { 'content-type': types[ext] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
}
