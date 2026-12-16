/* Tiny zero-dependency static server for Urinight Pro.
   Usage: node server.js [port]   (default 8080) */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = path.join(__dirname, 'www');
const PORT = parseInt(process.argv[2] || process.env.PORT || '8080', 10);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8'
};

function send(res, code, body, headers) {
  res.writeHead(code, Object.assign({ 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }, headers || {}));
  res.end(body);
}

const server = http.createServer(function (req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') { send(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' }); return; }
  let urlPath;
  try { urlPath = decodeURIComponent((req.url || '/').split('?')[0].split('#')[0]); }
  catch (e) { send(res, 400, 'Bad Request'); return; }
  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.normalize(path.join(ROOT, urlPath));
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) { send(res, 403, 'Forbidden'); return; }
  fs.stat(filePath, function (err, st) {
    if (err || !st.isFile()) { send(res, 404, 'Not Found'); return; }
    const type = TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
    if (req.method === 'HEAD') { res.end(); return; }
    const stream = fs.createReadStream(filePath);
    stream.on('error', function () { try { res.destroy(); } catch (e) {} });
    stream.pipe(res);
  });
});

server.on('error', function (err) {
  if (err && err.code === 'EADDRINUSE') console.error('Port ' + PORT + ' is already in use. Try: node server.js ' + (PORT + 1));
  else console.error('Server error:', err && err.message ? err.message : err);
  process.exit(1);
});

server.listen(PORT, function () {
  console.log('Urinight Pro is live:');
  console.log('  http://localhost:' + PORT + '/');
  const nets = os.networkInterfaces();
  Object.keys(nets).forEach(function (name) {
    (nets[name] || []).forEach(function (n) {
      if (n.family === 'IPv4' && !n.internal) console.log('  http://' + n.address + ':' + PORT + '/  (same Wi-Fi — great on a phone)');
    });
  });
  console.log('Press Ctrl+C to stop.');
});
