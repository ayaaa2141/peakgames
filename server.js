import express from 'express';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';

const PORT = 3000;
const ROOT_DIR = process.cwd();
const PUBLIC_GAMES_DIR = path.resolve(ROOT_DIR, 'public', 'games');

async function startServer() {
  const app = express();

  // Serve public/games with no-store cache headers so developer edits to games.json
  // or game HTML/CSS/JS files appear immediately on page refresh.
  app.use(
    '/games',
    (req, res, next) => {
      if (
        req.path === '/games.json' ||
        req.path.endsWith('.html') ||
        req.path.endsWith('.js') ||
        req.path.endsWith('.css')
      ) {
        res.setHeader('Cache-Control', 'no-store');
      }
      next();
    },
    express.static(PUBLIC_GAMES_DIR)
  );

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Playbox server running on http://localhost:${PORT}`);
  });
}

startServer();
