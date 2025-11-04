// vite-plugins.js
import { readFileSync, existsSync, readdirSync, fsync } from 'fs'
import path, { resolve, extname, basename } from 'path'
import ejs from 'ejs'
import fs from 'fs'

export default function ViteEjsPlus(options = {}) {  
  const { layout, partials = {}, data = {} } = options
  console.log("PARTIALS");
  console.log(partials);
  //Tạo cache lưu lại html của các trang đã render để tái sử dụng
  const cache = new Map();

  //Lấy ra layout được chỉ định trong page nếu có
  function getLayoutInfoFromPage(pageContent, pagePath) {
    const layoutMatch = pageContent.match(/<%\s*layout\s*=\s*['"](.+?)['"]\s*%>/)
    if(!layoutMatch) {
      return {
        layoutPath: layout && existsSync(layout) ? layout : null,
        cleanedContent: pageContent
      }
    }

    const layoutName = layoutMatch[1].trim();
    let layoutPath;

    if(layoutName.startsWith('/') || layoutName.startsWith('src/')) {
      layoutPath = resolve(layoutName);
    }else if(layoutName.startsWith('./') || layoutName.startsWith('../')) {
      layoutPath = resolve(pagePath, '..', layoutName);
    }else{
      layoutPath = resolve('src/common/layouts', `${layoutName}.ejs`);
    }

    return {
      layoutPath,
      cleanedContent: pageContent.replace(layoutMatch[0], ''),
    }
  }
  
  //Đọc nội dung layout, fallback nếu không có
  function getLayoutContent(layoutPath) {
    if(!layoutPath || !existsSync(layoutPath)) {
      return '<%- body %>';
    }
    return readFileSync(layoutPath, 'utf8');
  }

  //Load partials, và lưu lại
  const partialCache = new Map();
  function getResolvedPartials() {
    const resolvedPartials = {};
    for(const [key, file] of Object.entries(partials)){
      if(!existsSync(file)){
        resolvedPartials[key] = '';
        continue;
      }      
      //Lấy ra thời gian chỉnh sửa cuối cùng của file
      const lastModified = fs.statSync(file).mtimeMs; 
      //const cached = partialCache.get(file);

      //Nếu thời gian chỉnh sửa cuối cùng giống nhau thì dùng lại cache
      // if(cached && cached.mtime === lastModified){
      //   resolvedPartials[key] = cached.content;
      //   continue;
      // }

      const content = readFileSync(file, 'utf8');

      resolvedPartials[key] = content;
      partialCache.set(file, { content, mtime: lastModified });
    }

    for(const key in resolvedPartials){
      const rendered = ejs.render(resolvedPartials[key], {...data, partials: resolvedPartials});
      resolvedPartials[key] = rendered;
    }
    return resolvedPartials;
  }

  function renderPage(pagePath) {
    try {
      //Cache toàn bộ HTML đã render
      // if (cache.has(pagePath)) return cache.get(pagePath)

      const pageContent = readFileSync(pagePath, 'utf8')

      //Xem xem trang sử dụng layout nào
      const { layoutPath, cleanedContent } = getLayoutInfoFromPage(pageContent, pagePath)
      const layoutContent = getLayoutContent(layoutPath)

      //Lấy ra partials
      const resolvedPartials = getResolvedPartials()

      const sections = {}
      function section(key, value) {
        sections[key] = value
      }

      // Stack / Push
      const stacks = {}; // Lưu các stack
      function push(stackName, content) {
        if (!stacks[stackName]) stacks[stackName] = [];
        stacks[stackName].push(content);
      }

      function stack(stackName) {
        return stacks[stackName] ? stacks[stackName].join('\n') : '';
      }

      //Render body
      const body = ejs.render(cleanedContent, { partials: resolvedPartials, sections, section, push, stack}, { filename: pagePath });
      // const body = cleanedContent;
      //Render layout
      const rendered = ejs.render(
        layoutContent,
        // { ...data, body },
        {
          partials: resolvedPartials, 
          body, 
          sections, 
          section, 
          yield: (key, defaultValue) => sections[key] || defaultValue, 
          stack,
          push
        },  
        { filename: layoutPath || pagePath }
      )

      // 💾 6️⃣ Cache kết quả
      cache.set(pagePath, rendered)
      return rendered

    } catch (err) {
      console.error(`❌ Lỗi render trang ${pagePath}:`, err)
      return `<pre style="color:red;">EJS Render Error:\n${err.message}</pre>`
    }
  }
  return {
    name: 'vite-plugin-ejs-plus',
    enforce: 'pre',

    //Hook chạy khi dev server được tạo
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const obj = new URL(req.url, 'http://localhost')

        const { pathname } = new URL(req.url, 'http://localhost')
        //Mặc định trang index.ejs cho /
        let targetPath = pathname === '/' ? '/index.ejs' : pathname
        
        if (targetPath.endsWith('.ejs')) {
          //Lấy ra đường dẫn file trang cần render dựa vào request URL
          const filePath = resolve('src/pages', targetPath.slice(1))
          if (existsSync(filePath)) {
            try {
              let html = renderPage(filePath)
              // QUAN TRỌNG: Inject HMR client script vào HTML
              // Phải có script này thì trình duyệt mới kết nối WebSocket với Vite
              const hmrScript = `
                <script type="module">
                  import { createHotContext as __vite__createHotContext } from "/@vite/client";
                  if (import.meta.hot) {
                    import.meta.hot.accept(() => {
                      location.reload();
                    });
                  }
                </script>
                <script type="module" src="/@vite/client"></script>`

              // Inject trước </head> hoặc trước </body>
              if (html.includes('</head>')) {
                html = html.replace('</head>', `${hmrScript}\n</head>`)
              } else if (html.includes('</body>')) {
                html = html.replace('</body>', `${hmrScript}\n</body>`)
              } else {
                html = hmrScript + html
              }
              
              res.setHeader('Content-Type', 'text/html')
              //Gửi html tới trình duyệt để hiển thị
              res.end(html)
              return

            } catch (err) {
              res.statusCode = 500
              res.end(`<pre style="color:red;">EJS Render Error:\n${err.message}</pre>`)
              return
            }
          }else{
            res.statusCode = 404
            res.end('<h1>404 Not Found</h1>')
            return;
          }
        }
        //Nếu không phải .ejs thì tiếp tục xử lý bình thường
        next()
      })

      // Watch thư mục
      const watchDirs = [
        resolve('src/pages'),
        resolve('src/common'),
        resolve('static/scripts')
      ]

      for (const dir of watchDirs) {
        server.watcher.add(dir)
      }

      console.log('✅ Watching EJS folders:', watchDirs)

      // ✅ Khi file thay đổi → gửi lệnh reload
      server.watcher.on('change', (file) => {
        // if (file.endsWith('.ejs') || file.endsWith('.html')) {
          console.log('🔄 Reloading:', file)
          server.ws.send({ type: 'full-reload', path: '*' })
        // }
      })
    },

    // Build: convert .ejs → .html
    generateBundle(_, bundle) {
      const pagesDir = resolve('src/pages')
      const files = readdirSync(pagesDir).filter(f => extname(f) === '.ejs')

      for (const file of files) {
        const pagePath = resolve(pagesDir, file)
        const html = renderPage(pagePath)

        this.emitFile({
          type: 'asset',
          fileName: basename(file, '.ejs') + '.html',
          source: html,
        })
      }
    },

    // ✅ HMR handler - gửi full-reload
    handleHotUpdate({ file, server }) {
      if (file.endsWith('.ejs') || file.endsWith('.html')) {
        console.log('🔥 Hot update:', file)
        server.ws.send({ type: 'full-reload', path: '*' })
        return [] // Ngăn Vite xử lý thêm
      }
    },
  }
}