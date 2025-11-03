// vite.config.js
import { defineConfig } from 'vite'
import { resolve } from 'path'
import ViteEjsPlus from './vite-plugins.js'
import { readFileSync } from 'fs'

const rootDir = 'src/pages'
const commonDir = 'src/common'
const  publicDir = '../../static'
export default defineConfig({
  root: rootDir, // Giữ nguyên src/pages
  publicDir: publicDir,
  plugins: [
    ViteEjsPlus({
      layout: resolve(commonDir, 'layouts/base-layout.ejs'), //Layout mặc định
      partials: {
        header: resolve(commonDir, 'header.html'),
        footer: resolve(commonDir, 'footer.html'),
        meta: resolve(commonDir, 'meta.html'),
        mostViewed: resolve(commonDir, 'components/most-viewed.html'),
      },
      // data: {
      //   siteTitle: 'My EJS Website',
      //   year: new Date().getFullYear(),
      //   meta_data: readFileSync(resolve('src/common/meta.html'), 'utf-8'),
      //   header: readFileSync(resolve('src/common/header.html'), 'utf-8'),
      //   footer: readFileSync(resolve('src/common/footer.html'), 'utf-8'),
      // },
    }),
  ],

  server: {
    open: '/index.ejs', // ✅ Mở đúng file ejs
    port: 5173,
    watch: {
      include: ['src/pages/**/*', 'src/common/**/*'], // 👈 thêm dòng này
    },
  },

  build: {
    rollupOptions: {
      input: {
        index: resolve('src/pages/index.ejs'),
        news: resolve('src/pages/news.ejs'),
      },
    },
    outDir: '../../dist',
    emptyOutDir: true,
  },
})
