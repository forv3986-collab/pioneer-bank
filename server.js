const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const root = path.resolve(__dirname);
const publishedFiles = new Set();
const publishedDirectories = [];
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp'
};

for (const rule of fs.readFileSync(path.join(root, '.gitignore'), 'utf8').split(/\r?\n/)) {
  if (!rule.startsWith('!/')) {
    continue;
  }

  if (rule.endsWith('/**')) {
    publishedDirectories.push(rule.slice(2, -3));
  } else if (!rule.endsWith('/') && !/[?*]/.test(rule)) {
    publishedFiles.add(rule.slice(2));
  }
}

function isPublishedFile(relativePath) {
  const normalizedPath = relativePath.split(path.sep).join('/');
  if (['.gitignore', 'package.json', 'server.js'].includes(normalizedPath)) {
    return false;
  }
  if (publishedFiles.has(normalizedPath)) {
    return true;
  }
  return publishedDirectories.some(directory => normalizedPath.startsWith(`${directory}/`));
}

function respondNotFound(response) {
  response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end('Not found');
}

const server = http.createServer((request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Method not allowed');
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch {
    response.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Bad request');
    return;
  }

  const segments = pathname.split(/[\\/]+/).filter(Boolean);
  if (segments.some(segment => segment.startsWith('.'))) {
    respondNotFound(response);
    return;
  }

  const relativePath = segments.length ? path.join(...segments) : 'index.html';
  const filePath = path.resolve(root, relativePath);
  const relativeToRoot = path.relative(root, filePath);
  if (relativeToRoot.startsWith('..') || path.isAbsolute(relativeToRoot)) {
    respondNotFound(response);
    return;
  }
  if (!isPublishedFile(relativeToRoot)) {
    respondNotFound(response);
    return;
  }

  fs.stat(filePath, (statError, stats) => {
    if (statError) {
      if (statError.code !== 'ENOENT' && statError.code !== 'ENOTDIR') {
        console.error('Unable to access requested file:', statError.message);
        response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        response.end('Unable to serve this page');
        return;
      }
      respondNotFound(response);
      return;
    }

    const resolvedFile = stats.isDirectory() ? path.join(filePath, 'index.html') : filePath;
    fs.readFile(resolvedFile, (readError, contents) => {
      if (readError) {
        if (readError.code !== 'ENOENT' && readError.code !== 'ENOTDIR') {
          console.error('Unable to read requested file:', readError.message);
          response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
          response.end('Unable to serve this page');
          return;
        }
        respondNotFound(response);
        return;
      }

      response.writeHead(200, {
        'Content-Length': contents.length,
        'Content-Type': contentTypes[path.extname(resolvedFile).toLowerCase()] || 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff'
      });
      response.end(request.method === 'HEAD' ? undefined : contents);
    });
  });
});

const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid TCP port number.');
}

server.listen(port, '0.0.0.0', () => {
  console.log(`Pioneer Bank public site listening on port ${port}.`);
});
