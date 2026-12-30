const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ttf': 'font/ttf' };
const files = new Set(['index.html', 'homepage.html', 'register.html', 'mentor.html', 'team.html', 'success.html', 'admin.html', 'home.css', 'admin.css', 'mentor.css', 'app.js', 'admin.js', 'success.js', 'security.js', 'sanitize.js', 'env.js', 'backend/firebaseconfig.js']);

http.createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
    catch { res.writeHead(400); res.end(); return; }
    const name = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    if (name.split(/[\\/]/).some(part => part.startsWith('.')) || name.includes('\\') ||
        !(files.has(name) || /^(assets|font)\//.test(name))) { res.writeHead(404); res.end(); return; }
    const target = path.resolve(root, name);
    if (!target.startsWith(root + path.sep) || !types[path.extname(target).toLowerCase()]) { res.writeHead(404); res.end(); return; }
    fs.readFile(target, (err, data) => {
        if (err) { res.writeHead(404); res.end(); return; }
        res.writeHead(200, { 'Content-Type': types[path.extname(target).toLowerCase()] });
        res.end(req.method === 'HEAD' ? undefined : data);
    });
}).listen(process.env.PORT || 8000, () => console.log(`HTML site listening on port ${process.env.PORT || 8000}`));
