# Hot Reload Setup cho Vite HTML Project

## 🚀 Tính năng đã thiết lập

### 1. **Hot Reload cho HTML**
- Tự động reload khi thay đổi file HTML trong `src/pages/`
- Theo dõi thay đổi HTML partials trong `src/common/`
- Full page reload khi thay đổi header.html hoặc footer.html

### 2. **Hot Reload cho CSS**
- Tự động inject CSS changes không cần reload trang
- Source maps được bật để debug dễ dàng
- Live reload khi thay đổi `src/assets/style.css`

### 3. **Hot Reload cho JavaScript**
- Module hot replacement cho JavaScript files
- Tự động reload khi thay đổi `src/assets/main.js`
- Console logs để track thay đổi

## 📁 Cấu trúc Project

```
vite-html/
├── src/
│   ├── pages/
│   │   └── index.html          # Trang chính
│   ├── common/
│   │   ├── header.html         # Header partial
│   │   └── footer.html         # Footer partial
│   └── assets/
│       ├── style.css           # CSS chính
│       └── main.js             # JavaScript chính
├── vite.config.js              # Cấu hình Vite với hot reload
├── vite-plugins.js             # Custom plugins
└── package.json
```

## 🔧 Cách sử dụng

### Khởi động Development Server:
```bash
pnpm run dev
# hoặc
npm run dev
```

Server sẽ chạy tại: http://localhost:3000

### Test Hot Reload:

1. **Test HTML Reload:**
   - Thay đổi nội dung trong `src/pages/index.html`
   - Trang sẽ tự động reload

2. **Test HTML Partials:**
   - Thay đổi `src/common/header.html` hoặc `src/common/footer.html`
   - Trang sẽ full reload để cập nhật partials

3. **Test CSS Hot Reload:**
   - Thay đổi styles trong `src/assets/style.css`
   - CSS sẽ được inject ngay lập tức không cần reload

4. **Test JavaScript Hot Reload:**
   - Thay đổi code trong `src/assets/main.js`
   - JavaScript sẽ được reload và execute lại

## ⚙️ Cấu hình Hot Reload

### Server Configuration:
```javascript
server: {
  watch: {
    include: ['src/**/*'],     // Theo dõi tất cả file trong src
    exclude: ['node_modules/**'], // Loại trừ node_modules
  },
  hmr: {
    overlay: true,             // Hiển thị error overlay
    port: 24678,              // Port cho HMR
  },
  open: true,                 // Tự động mở browser
  port: 3000,                // Port của dev server
  host: true,                // Cho phép truy cập từ bên ngoài
}
```

### HTML Partials Watcher:
- Plugin custom theo dõi thay đổi HTML partials
- Tự động reload khi header.html hoặc footer.html thay đổi
- Console logs để track thay đổi

## 🎯 Tính năng nâng cao

### 1. **Error Overlay**
- Hiển thị lỗi compile trực tiếp trên browser
- Hot reload indicator trong console

### 2. **Source Maps**
- CSS source maps cho debugging
- JavaScript source maps được bật

### 3. **Live Reload Indicator**
- Visual indicator khi hot reload trigger
- Console messages để track changes

## 🔍 Debugging

### Console Messages:
- `🚀 App initialized` - App khởi tạo thành công
- `🔥 Hot reload active` - Hot reload đang hoạt động
- `🔥 HTML partial thay đổi` - Partial file thay đổi
- `🔥 Hot reload triggered!` - JavaScript hot reload

### Kiểm tra Hot Reload:
1. Mở Developer Tools (F12)
2. Kiểm tra Console tab
3. Thay đổi file và quan sát messages

## 📝 Lưu ý

- Hot reload chỉ hoạt động trong development mode
- CSS changes không cần reload trang
- HTML và JavaScript changes sẽ reload trang
- Partials changes trigger full page reload
- Tất cả changes được log trong console

## 🛠️ Troubleshooting

### Nếu Hot Reload không hoạt động:
1. Kiểm tra console có error không
2. Restart dev server: `Ctrl+C` và chạy lại `pnpm run dev`
3. Kiểm tra file paths trong vite.config.js
4. Đảm bảo files nằm trong thư mục `src/`