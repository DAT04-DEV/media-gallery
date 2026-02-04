# 🎨 Media Gallery - Xem & Chỉnh sửa Ảnh/Video

Web app đơn giản để xem, chỉnh sửa và quản lý ảnh/video trên GitHub.

## ✨ Tính năng

- 📤 **Upload ảnh/video** - Kéo thả hoặc chọn file
- 🔄 **Xoay** - Xoay 90°, 180°, hoặc góc tùy chỉnh
- 🔍 **Zoom** - Thu phóng từ 50% đến 200%
- 🎨 **Filter** - Grayscale, Sepia, Invert, Blur
- ☀️ **Độ sáng** - Điều chỉnh 0-200%
- 🌗 **Độ tương phản** - Điều chỉnh 0-200%
- 🔀 **Lật** - Lật ngang/dọc
- 💾 **Tải xuống** - Lưu ảnh đã chỉnh sửa
- 📂 **Gallery** - Xem tất cả file đã upload

## 🚀 Cách sử dụng

### 1. Upload file lên GitHub

**Cách 1: Qua VS Code**
```bash
# Di chuyển vào thư mục project
cd MEDIA-GALLERY

# Tạo thư mục media (nếu chưa có)
mkdir -p media/images
mkdir -p media/videos

# Copy ảnh/video vào
# Windows
copy "C:\path\to\images\*" media\images\
# Mac/Linux
cp /path/to/images/* media/images/

# Thêm file vào Git
git add .

# Commit
git commit -m "Add media files"

# Push lên GitHub
git push origin main
```

**Cách 2: Qua GitHub Web Interface**
1. Vào repository trên GitHub
2. Click "Add file" → "Upload files"
3. Kéo thả file vào
4. Click "Commit changes"

### 2. Sử dụng Web App

1. Mở file `index.html` trong trình duyệt
2. Kéo thả hoặc chọn ảnh/video
3. Sử dụng các công cụ chỉnh sửa:
   - **Xoay**: Các nút xoay hoặc `Ctrl + ←/→`
   - **Zoom**: Slider hoặc phím `+/-`
   - **Filter**: Chọn filter mong muốn
   - **Reset**: Nút Reset All hoặc phím `R`
   - **Tải xuống**: Lưu ảnh đã chỉnh sửa

### 3. Deploy lên GitHub Pages (Tùy chọn)

Để có URL công khai cho web app:

1. Vào **Settings** của repository
2. Chọn **Pages** (menu bên trái)
3. Tại **Source**, chọn **main** branch
4. Click **Save**
5. Đợi vài phút, web app sẽ có URL: `https://username.github.io/media-gallery/`

## 📁 Cấu trúc thư mục

```
MEDIA-GALLERY/
├── index.html          # Giao diện chính
├── style.css           # CSS styling
├── script.js           # JavaScript logic
├── README.md           # Hướng dẫn (file này)
└── media/              # Thư mục chứa ảnh/video
    ├── images/         # Ảnh
    └── videos/         # Video
```

## ⌨️ Phím tắt

- `Ctrl + ←` - Xoay trái 90°
- `Ctrl + →` - Xoay phải 90°
- `+` hoặc `=` - Zoom in
- `-` - Zoom out
- `R` - Reset tất cả

## 🔧 Yêu cầu

- Trình duyệt hiện đại (Chrome, Firefox, Safari, Edge)
- Git (để upload lên GitHub)
- GitHub account

## 📝 Lưu ý

- File video không thể chỉnh sửa trực tiếp trên web, chỉ có thể xoay và zoom view
- Kích thước file nên < 100MB để GitHub chấp nhận
- Định dạng hỗ trợ: JPG, PNG, GIF, WebP, MP4, WebM

## 🎯 Tính năng sắp tới

- [ ] Chỉnh sửa video trực tiếp
- [ ] Thêm text/watermark
- [ ] Crop ảnh
- [ ] Upload trực tiếp lên GitHub qua API
- [ ] Tạo slideshow

## 📧 Liên hệ

Nếu có vấn đề hoặc góp ý, tạo Issue trên GitHub repo!

---

Made with ❤️ by Claude
