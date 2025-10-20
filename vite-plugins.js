import { createHtmlPlugin } from 'vite-plugin-html';
import { resolve } from 'path';
import { readFileSync, existsSync, watchFile } from 'fs';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Cache for partials content
let partialsCache = new Map();

// Function to read partials with hot reload support
function readPartial(partialPath) {
  if (existsSync(partialPath)) {
    const content = readFileSync(partialPath, 'utf-8');
    partialsCache.set(partialPath, content);
    return content;
  }
  return '';
}

// Plugin to watch HTML partials for changes
export function htmlPartialsPlugin() {
  return {
    name: 'html-partials-hot-reload',
    configureServer(server) {
      // Watch common directory for changes
      const commonDir = resolve(__dirname, 'src/common');
      
      // Watch header.html
      const headerPath = resolve(commonDir, 'header.html');
      if (existsSync(headerPath)) {
        watchFile(headerPath, () => {
          console.log('🔥 Header partial changed, reloading...');
          server.ws.send({
            type: 'full-reload'
          });
        });
      }
      
      // Watch footer.html
      const footerPath = resolve(commonDir, 'footer.html');
      if (existsSync(footerPath)) {
        watchFile(footerPath, () => {
          console.log('🔥 Footer partial changed, reloading...');
          server.ws.send({
            type: 'full-reload'
          });
        });
      }
    },
  };
}

// Main HTML plugin configuration
export function createHtmlConfig() {
  return createHtmlPlugin({
    minify: false, // Disable minify in dev for better debugging
    inject: {
      data: {
        header: readPartial(resolve(__dirname, 'src/common/header.html')),
        footer: readPartial(resolve(__dirname, 'src/common/footer.html')),
      },
    },
  });
}