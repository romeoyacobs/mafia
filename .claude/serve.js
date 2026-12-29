const http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png' };
http.createServer((q, r) => { const n = new URL(q.url, 'http://x').pathname.slice(1).replace(/\.\./g, '') || 'index.html'; fs.readFile(path.join(root, n), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': (type[path.extname(n)] || 'text/plain') , 'cache-control': 'no-store' }); r.end(b); }); }).listen(4173, '127.0.0.1');
