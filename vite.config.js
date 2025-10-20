import { defineConfig } from 'vite';
import { createHtmlPlugin } from 'vite-plugin-html';
import { resolve } from 'path';
import { readFileSync, existsSync } from 'fs';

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
            const metaPath = resolve(process.cwd(), 'src/common/meta.html');

            // Theo dõi header.html
            if (existsSync(headerPath)) {
                server.watcher.add(headerPath);
            }

            // Theo dõi footer.html  
            if (existsSync(footerPath)) {
                server.watcher.add(footerPath);
            }
            // Theo dõi meta.html   
            if (existsSync(metaPath)) {
                server.watcher.add(metaPath);
            }

            // Lắng nghe thay đổi file
            server.watcher.on('change', (file) => {
                if (file.includes('src/common/')) {
                    console.log('🔥 HTML partial thay đổi:', file);

                    // Restart the server để reload partials
                    server.restart();
                }
            });
        },
    };
}

// Dynamic HTML plugin that reads partials fresh each time
function dynamicHtmlPlugin() {
    return {
        name: 'dynamic-html',
        transformIndexHtml: {
            order: 'pre',
            handler(html, context) {
                // Read fresh content from partials on each request
                const headerContent = readPartial(resolve(process.cwd(), 'src/common/header.html'));
                const footerContent = readPartial(resolve(process.cwd(), 'src/common/footer.html'));
                const metaContent = readPartial(resolve(process.cwd(), 'src/common/meta.html'));

                // Replace template placeholders
                return html
                    .replace(/<%- header %>/g, headerContent)
                    .replace(/<%- footer %>/g, footerContent)
                    .replace(/<%- meta_data %>/g, metaContent);
            }
        }
    };
}

export default defineConfig({
    plugins: [
        // Remove the createHtmlPlugin and use our dynamic plugin instead
        dynamicHtmlPlugin(),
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