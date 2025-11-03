Hệ thống Template EJS + Vite  
I. Giới thiệu
Hệ thống này giúp phát triển các website tĩnh sử dụng EJS template engine và Vite. Các tính năng chính:
1. Kế thừa layout: Mỗi trang có thể kế thừa một layout gốc.
2. Component dùng chung: Có thể tạo một component dùng chung cho layout, trang.
3. Quản lí tài nguyên (CSS/js): Mỗi trang có thể thêm script, style của riêng mình vào layout kế thừa
4. Quản lí meta
   
Cấu trúc thư mục chuẩn:

```
├─ package-lock.json
├─ package.json
├─ postcss.config.js
├─ README.md
├─ src
│  ├─ common 
│  │  ├─ components
│  │  │  └─ most-viewed.html
│  │  ├─ footer.html
│  │  ├─ header.html
│  │  └─ layouts 
│  │     ├─ article-detail-layout.ejs
│  │     └─ baselayout.ejs
│  └─ pages
│     ├─ index.ejs
│     └─ news.ejs
├─ static
│  ├─ output.css
│  └─ scripts
│     ├─ index.js
│     ├─ main.js
│     └─ news.js
├─ styles
│  └─ input.css
├─ tailwind.config.ts
├─ vite-plugins.js
└─ vite.config.js
```

II. Cách dùng 
1. Kế thừa layout.

B1: Tạo layout. Tạo một file layout, ví dụ, base-layout.ejs, trong /src/common/layouts.

```html
<!DOCTYPE html>
<html lang="vi">
  <head>
    <link rel="stylesheet" href="/static/css/base-layout.css" />
  </head>
  <body class="career-theme">
    <header>Layout Cơ bản</header>

    <main><%- body %></main>

    <footer>Bản quyền © 2025</footer>
  </body>
</html>
```

Thẻ `<%- body %>` sẽ là nơi được thay thế bằng nội dung trang kế thừa base-layout.ejs

B2: Tạo trang. Tạo một file page, ví dụ index.ejs, trong /src/common/pages.
```html
<h1>Trang chủ</h1>
<p>Trang này kế thừa từ baselayout.ejs</p>
```

B3: Chỉ định layout kế thừa. Hiện tại, nếu như một trang không chỉ định, hệ thống sẽ mặc định nó kế thừa layout base-layout.ejs.
Để kế thừa layout, viết dòng theo cú pháp này ở đầu trang như sau 
```html
<% layout = "src/common/layouts/<tên file layout>" %>
```
!Lưu ý: Các file pages, layouts trong dự án này đều phải được đặt đuôi file ejs

2. Component dùng chung

B1: Tạo component, ví dụ footer.html, trong /src/common.

```html
<footer>Bản quyền © 2025</footer>
```

B2: Đăng kí tên mong muốn cho component, và đường dẫn tới component trong vite.config.js
```js
export default defineConfig({
  root: rootDir,
  publicDir: publicDir,
  plugins: [
    ViteEjsPlus({
      layout: resolve(commonDir, 'layouts/base-layout.ejs'), //Layout mặc định
      partials: {
        footer: resolve("/src/common/footer.html"), //Đăng kí component với tên "footer".
      },
    }),
  ],
})
```
B3: Sau khi đã đăng kí tên, sử dụng component này vào page, hoặc layout. Sử dụng cú pháp như sau:
```html
<%- partials.<tên component đăng kí> %>
```
Lúc này, nội dung html của component sẽ được thêm vào file tương ứng

3. Quản lí tài nguyên (CSS/js):
Sau khi đã xây dựng xong trang, kế thừa layout, để thêm các tài nguyên như link cdn, css, script, có thể thêm vào layout. Tuy nhiên, khi mà nhiều page cùng kế thừa một layout, có những trang sẽ load những cdn, script không dùng tới, gây dư thừa và tiêu tốn tài nguyên không cần thiết. Có thể đẩy những tài nguyên riêng của mỗi trang lên layout bằng các cách sau:
a) Style
B1: Đẩy các style riêng của trang lên layout. Cú pháp như sau:

```html
push('styles', `<Các thẻ script>`)
```
Ví dụ:

```html
push('styles', `
  <link rel="stylesheet" href="/index.css">
  <link rel="preload" href="./static/libs/splidejs/css/splide.min.css" as="style"
        onload="this.onload=null;this.rel='stylesheet'">
`)
<h1>Trang chủ</h1>
<p>Trang này kế thừa từ baselayout.ejs</p>
```

B2: Để nhận những nội dung được đây lên, cập nhật base-layout.ejs như sau:

```html
<!DOCTYPE html>
<html lang="vi">
  <head>
    <link rel="stylesheet" href="/static/css/base-layout.css" />
    <%- stack('styles') %> //Thêm đoạn này
  </head>
  <body class="career-theme">
    <header>Layout Cơ bản</header>

    <main><%- body %></main>

    <footer>Bản quyền © 2025</footer>
  </body>
</html>
```
Có thể làm tương tự với script.

B1: Cập nhật index.ejs

```html
push('styles', `
  <link rel="stylesheet" href="/index.css">
  <link rel="preload" href="./static/libs/splidejs/css/splide.min.css" as="style"
        onload="this.onload=null;this.rel='stylesheet'">
`)
push('scripts', '<script src="/scripts/index.js"></script>');

<h1>Trang chủ</h1>
<p>Trang này kế thừa từ baselayout.ejs</p>
```

B2: Cập nhật base-layout.ejs

```html
<!DOCTYPE html>
<htm lang="vi">
  <head>
    <link rel="stylesheet" href="/static/css/base-layout.css" />
    <%- stack('styles') %> //Thêm đoạn này
  </head>
  <body class="career-theme">
    <header>Layout Cơ bản</header>

    <main><%- body %></main>

    <footer>Bản quyền © 2025</footer>
    <%- stack('scripts') %>
  </body>
</html>
```

4. Quản lí meta
Có thể quản lí meta của từng trang như sau:

B1: Cập nhật file layout với các thẻ meta như sau:

```html
<%- yield('<tên thuộc tính meta', '<giá trị mặc định>') %>
```

Cụ thể, file base-layout.ejs:

```html
<!DOCTYPE html>
<html lang="vi">
  <head>
    <link rel="stylesheet" href="/static/css/base-layout.css" />
    <meta name="description" content="<%- yield('description', 'Mô tả mặc định') %>">
    <meta name="keywords" content="<%- yield('keywords', 'mặc định, từ khóa') %>">
    <%- stack('styles') %> //Thêm đoạn này
  </head>
  <body class="career-theme">
    <header>Layout Cơ bản</header>

    <main><%- body %></main>

    <footer>Bản quyền © 2025</footer>
    <%- stack('scripts') %>
  </body>
</html>
```

B2: Trong trang kế thừa layout, (ví dụ index.ejs), để cập nhật các giá trị mặc định trên, thực hiện như sau:
```html
section('<tên thuộc tính meta', '<giá trị cập nhật>')
```
Cụ thể
```html
section('title', 'Trang chủ báo mới')
section('description', 'Tin tức mới nhất')
section('keywords', 'home, news, articles')

push('styles', `
  <link rel="stylesheet" href="/index.css">
  <link rel="preload" href="./static/libs/splidejs/css/splide.min.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
`)
push('scripts', '<script src="/scripts/index.js"></script>');

<h1>Trang chủ</h1>
<p>Trang này kế thừa từ baselayout.ejs</p>
```




