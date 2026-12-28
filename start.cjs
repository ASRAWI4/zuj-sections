// Serve only this prototype's static files on the local machine.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const dist = path.join(__dirname, 'dist');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png'
};

const server = http.createServer((request, response) => {
  const route = request.url.split('?')[0];
  const name = route === '/' ? 'index.html' : route.slice(1);
  const type = types[path.extname(name)];
  if (!type || !/^[a-zA-Z0-9_-]+\.[a-z]+$/.test(name)) {
    response.writeHead(404).end();
    return;
  }
  fs.readFile(path.join(dist, name), (error, data) => {
    if (error) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, {'Content-Type': type, 'Cache-Control': 'no-store'});
    response.end(data);
  });
});

server.on('error', error => {
  console.error('Could not start the local preview:', error.message);
  process.exitCode = 1;
});
server.listen(0, '127.0.0.1', () => {
  const url = 'http://127.0.0.1:' + server.address().port + '/';
  console.log('Phase 4 local preview: ' + url);
  console.log('Press Ctrl+C to stop.');
  if (process.argv.includes('--open') && process.platform === 'win32') {
    require('node:child_process').execFile('explorer.exe', [url], {windowsHide: true});
  }
});