import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

// Do not expose server/config files over HTTP.
const BLOCKED_PREFIXES = ['/server.js', '/package.json', '/package-lock.json', '/metadata.json', '/node_modules'];
app.use((req, res, next) => {
  const reqPath = req.path.toLowerCase();
  if (BLOCKED_PREFIXES.some((prefix) => reqPath === prefix || reqPath.startsWith(`${prefix}/`))) {
    return res.status(404).send('Not Found');
  }
  return next();
});

// Serve the static repository root with directory index support and trailing-slash redirects
// so relative links (./ and ../) across all story folders resolve accurately.
app.use(
  express.static(__dirname, {
    index: 'index.html',
    dotfiles: 'ignore',
    redirect: true,
    extensions: ['html'],
  })
);

app.use((_req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Universo Lignum serving static site at http://${HOST}:${PORT}`);
});
