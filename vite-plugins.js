import { defineConfig } from 'vite';
import { resolve } from 'path';
import { readFileSync, existsSync } from 'fs';

// Function to read partials
function readPartial(path) {
  if (existsSync(path)) {
    return readFileSync(path, 'utf-8');
  }
  return '';
}

// Middleware to handle HTML with partials
function htmlPartialsMiddleware() {
  return {
    name: 'html-partials-middleware',
    configureServer(server) {
      // Add watcher for partials
      const headerPath = resolve(process.cwd(), 'src/common/header.html');
      const metaPath = resolve(process.cwd(), 'src/common/meta.html');
      const footerPath = resolve(process.cwd(), 'src/common/footer.html');

      [headerPath, metaPath, footerPath].forEach(path => {
        if (existsSync(path)) {
          server.watcher.add(path);
        }
      });
      
      // Handle file changes
      server.watcher.on('change', (file) => {
        if (file.includes('src/common/')) {
          console.log('🔥 HTML partial changed:', file);
          server.ws.send({
            type: 'full-reload'
          });
        }
      });

      // Middleware to process HTML files
      server.middlewares.use('/', (req, res, next) => {
        if (req.url && req.url.endsWith('.html')) {
          const filePath = resolve(server.config.root, req.url.slice(1));
          
          if (existsSync(filePath)) {
            let html = readFileSync(filePath, 'utf-8');
            
            // Replace partials
            const headerContent = readPartial(resolve(process.cwd(), 'src/common/header.html'));
            const footerContent = readPartial(resolve(process.cwd(), 'src/common/footer.html'));
            
            html = html
              .replace(/<%- header %>/g, headerContent)
              .replace(/<%- footer %>/g, footerContent);
            
            res.setHeader('Content-Type', 'text/html');
            res.end(html);
            return;
          }
        }
        next();
      });
    }
  };
}

export default defineConfig({
  plugins: [
    htmlPartialsMiddleware(),
  ],
  server: {
    watch: {
      include: ['src/**/*'],
      exclude: ['node_modules/**'],
    },
    hmr: {
      overlay: true,
      port: 24678,
    },
    open: true,
    port: 5174,
    host: true,
    cors: true,
  },
  optimizeDeps: {
    include: [],
  },
  css: {
    devSourcemap: true,
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), 'src/pages/index.html'),
      },
    },
    watch: {
      include: 'src/**',
      exclude: 'node_modules/**'
    },
  },
  root: 'src/pages',
});