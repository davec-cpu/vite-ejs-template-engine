import { defineConfig } from 'vite';
import { createHtmlPlugin } from 'vite-plugin-html';
import { resolve } from 'path';
import { readFileSync, existsSync, watchFile } from 'fs';

// Function to read partials with hot reload support
function readPartial(path) {
  if (existsSync(path)) {
    return readFileSync(path, 'utf-8');
  }
  return '';
}

// Plugin để theo dõi thay đổi HTML partials
function htmlPartialsWatcher() {
  return {
    name: 'html-partials-watcher',
    configureServer(server) {
      // Theo dõi thư mục common
      const headerPath = resolve(process.cwd(), 'src/common/header.html');
      const footerPath = resolve(process.cwd(), 'src/common/footer.html');
      
      // Theo dõi header.html
      if (existsSync(headerPath)) {
        server.watcher.add(headerPath);
      }
      
      // Theo dõi footer.html  
      if (existsSync(footerPath)) {
        server.watcher.add(footerPath);
      }
      
      // Lắng nghe thay đổi file
      server.watcher.on('change', (file) => {
        if (file.includes('src/common/')) {
          console.log('🔥 HTML partial thay đổi:', file);
          server.ws.send({
            type: 'full-reload',
            path: '*'
          });
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [
    createHtmlPlugin({
      minify: false, // Tắt minify trong dev để debug dễ hơn
      inject: {
        data: {
          header: readPartial(resolve(process.cwd(), 'src/common/header.html')),
          footer: readPartial(resolve(process.cwd(), 'src/common/footer.html')),
        },
      },
    }),
    htmlPartialsWatcher(),
  ],
  server: {
    // Cấu hình hot reload
    watch: {
      // Theo dõi thay đổi trong tất cả file src
      include: ['src/**/*'],
      // Loại trừ node_modules
      exclude: ['node_modules/**'],
    },
    // Bật hot reload cho HTML files
    hmr: {
      overlay: true, // Hiển thị error overlay
      port: 24678, // Port cho HMR
    },
    // Tự động mở browser
    open: true,
    // Cấu hình port
    port: 5174,
    host: true, // Cho phép kết nối từ bên ngoài
    // Cors configuration
    cors: true,
  },
  // Tối ưu hóa development
  optimizeDeps: {
    include: [],
  },
  // Cấu hình CSS
  css: {
    devSourcemap: true, // Source map cho CSS
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), 'src/pages/index.html'),
      },
    },
    // Theo dõi thay đổi trong build
    watch: {
      include: 'src/**',
      exclude: 'node_modules/**'
    },
  },
  root: 'src/pages',
});