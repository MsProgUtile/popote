import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(process.argv[2] || 'dist');
const prefix = (process.argv[3] || '').replace(/\/$/,'');
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json', '.webmanifest':'application/manifest+json', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg' };
http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let name = decodeURIComponent(url.pathname);
    if(prefix){ if(!name.startsWith(prefix+'/')) throw new Error('Not found');name=name.slice(prefix.length); }
    const file = path.resolve(root, '.' + (name.endsWith('/') ? name + 'index.html' : name));
    if (!file.startsWith(root + path.sep)) throw new Error('Forbidden');
    const data = await fs.readFile(file);
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control':'no-cache' }); res.end(data);
  } catch { res.writeHead(404); res.end('Introuvable'); }
}).listen(Number(process.env.PORT || 4173), '127.0.0.1', () => console.log('Popote : http://127.0.0.1:' + (process.env.PORT || 4173)));
