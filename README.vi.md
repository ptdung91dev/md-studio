<div align="center">

<img src="media/icon.png" alt="MD Studio Icon" width="96" />

# MD Studio

**Không gian làm việc Markdown & Mermaid nền tối (Dark-mode) cho VS Code — giao diện kỹ thuật phẳng, thanh bên Local Files & Outline scroll-spy đóng mở linh hoạt, Document Minimap trực tiếp, thanh Zoom cột nước (10%–500%), chuyển đổi nhanh EN / 日本語 / Tiếng Việt, và xuất PDF 2-pass offline kèm Mục lục trang 1 có thể click.**

[![VS Code Engine](https://img.shields.io/badge/VS%20Code-%5E1.85.0-007ACC?style=flat-square&logo=visualstudiocode&logoColor=white)](https://code.visualstudio.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Mermaid](https://img.shields.io/badge/Mermaid-v11%20Offline-FF3670?style=flat-square)](https://mermaid.js.org/)
[![Marked](https://img.shields.io/badge/Marked-v12%20Offline-222222?style=flat-square)](https://marked.js.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)
[![Version](https://img.shields.io/badge/Version-1.1.1-388BFD?style=flat-square)](CHANGELOG.md)
[![Languages](https://img.shields.io/badge/UI-EN%20%7C%20%E6%97%A5%E6%9C%AC%E8%AA%9E%20%7C%20VI-10B981?style=flat-square)](#giao-di%E1%BB%87n-%C4%91a-ng%C3%B4n-ng%E1%BB%AF)

[English](README.md) · [Tiếng Việt](README.vi.md) · [日本語](README.ja.md) · [Ghi chú phát hành (Release Notes)](CHANGELOG.md)

</div>

---

## Hình ảnh giao diện & File PDF mẫu

<p align="center">
  <img src="demo/screenshot_1.jpg" alt="Giao diện MD Studio nền tối trong VS Code" width="100%" />
</p>
<p align="center">
  <em>Không gian làm việc MD Studio nền tối: thanh bên Local Files, khung xem trước Markdown trực tiếp, thanh Zoom cột nước &amp; Document Minimap và Outline scroll-spy.</em>
</p>

<p align="center">
  <img src="demo/screenshot_2.jpg" alt="Trang 1 Mục lục PDF có thể click" width="680" />
</p>
<p align="center">
  <em>Kết quả xuất PDF 2-pass offline (giao diện Light chuẩn in ấn) với trang 1 Mục lục có thể click, header/footer tùy biến và số trang chính xác.</em>
</p>

> **File PDF xuất mẫu:** [Mở `demo/README.pdf`](demo/README.pdf) *(được xuất trực tiếp từ `README.md` bằng MD Studio — trên GitHub có thể click để xem trực tiếp hoặc tải về).*

---

## Tại sao chọn MD Studio?

Trình xem trước Markdown mặc định thường thiếu các công cụ chuyên sâu khi làm việc với tài liệu kiến trúc, nhiều sơ đồ Mermaid, hoặc cần xuất PDF chỉn chu để bàn giao. **MD Studio** mang đến một không gian viết và xuất bản tài liệu hoạt động hoàn toàn offline ngay trong VS Code:

- **Không phụ thuộc CDN hay mạng ngoài khi render**: Đóng gói sẵn `marked` và `mermaid` vào extension (`media/vendor/`), đảm bảo xem trước và vẽ sơ đồ mượt mà ngay cả khi mất mạng.
- **Engine xuất PDF 2-pass tích hợp sẵn**: Kết nối trực tiếp tới Microsoft Edge hoặc Google Chrome có sẵn trên máy thông qua Chrome DevTools Protocol (CDP) không phụ thuộc thư viện ngoài — tạo sơ đồ Mermaid dạng vector sắc nét, Mục lục trang 1 có số trang chính xác và click nhảy thẳng tới tiêu đề, kèm PDF bookmarks (`/Outlines`) và Header/Footer tùy biến.

---

## Tính năng nổi bật

### 1. Giao diện kỹ thuật nền tối (Flat Dark-Mode Engineering UI)
- 3 chế độ hiển thị **Preview · Split · Edit** kèm tùy chọn **Cuộn đồng bộ** (`Sync scroll`).
- **Tìm kiếm & Thay thế chuẩn VS Code (`Ctrl+F` / `Ctrl+H`)**: Hoạt động mượt trên cả Preview, Split và Edit (có thể Replace trực tiếp ngay trong Preview mà không bị chuyển sang Split); hỗ trợ **Match Case** (`Alt+C`), **Whole Word** (`Alt+W`), **Regex** (`Alt+R` với nhóm bắt `$1`–`$99`), **Preserve Case** (`Alt+P`), highlight đồng bộ ở Editor/Preview, vạch đánh dấu trên Minimap, không tự nhảy cuộn khi đang gõ, và hoàn tác `Ctrl+Z`.
- **Thanh công cụ chèn nhanh Markdown & Mermaid**: Chèn `H1`–`H3`, In đậm, In nghiêng, code nội dòng, khối code, danh sách, task list, trích dẫn, bảng và mẫu sơ đồ Mermaid chỉ với 1 click.
- **Hỗ trợ GitHub Flavored Markdown & Alerts**: Hiển thị đẹp các khối `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]` cùng nút **Copy Code** nhanh.
- **Focus Mode**: Ẩn các thanh bên để tập trung tối đa vào nội dung đọc hoặc viết.

### 2. Điều hướng, Outline & Minimap trực tiếp
- **Thanh bên Local Files (`Ctrl+B`)**:
  - Chuyển đổi tức thì giữa 2 chế độ quét: **Thư mục hiện tại (`Current folder`)** và **Gộp tất cả (`Flat all`)**.
  - Click vào file `.md` để mở ngay trong tab hiện tại; hover vào file chưa mở sẽ hiện nút **`MD-TAB`** để mở ở tab mới (mỗi file chỉ mở tối đa 1 tab).
  - Tạo nhanh file `.md` mới từ mẫu có sẵn hoặc mở file gốc bằng trình soạn thảo mặc định của VS Code.
- **Hai nút mở nhanh `MD-tab` & `MD-win`**: Xuất hiện trên thanh tiêu đề Editor và menu chuột phải (Explorer, Editor, tiêu đề Tab) để mở bằng Custom Editor trong tab mới (`MD-tab`) hoặc tách ra cửa sổ nổi độc lập (`MD-win`).
- **Outline Scroll-Spy (`Ctrl+Shift+O`)**: Cây mục lục chuyên biệt cho tài liệu hiện tại, có ô lọc tiêu đề tức thì, cuộn dọc độc lập mượt mà với tài liệu dài và tự động cuộn theo mục đang đọc *(tạm dừng khi con trỏ nằm trong mục lục)*.
- **Document Minimap trực tiếp (`M`)**: Bản đồ thu nhỏ cấu trúc văn bản vẽ trên canvas ngay trong khung xem trước, hiển thị cả vị trí kết quả tìm kiếm và hỗ trợ click/kéo để cuộn nhanh.

### 3. Zoom chính xác & Trình xem sơ đồ tương tác
- **Thanh Zoom cột nước (10%–500%)**: Thanh trượt dọc nổi bên phải khung Preview, đồng bộ hai chiều với cụm `− / 100% / +` trên thanh công cụ và phím tắt (`Ctrl+=`, `Ctrl+-`, `Ctrl+0`).
- **Thẻ sơ đồ Mermaid & Cửa sổ Lightbox**:
  - Sao chép nhanh mã nguồn Mermaid từ từng thẻ sơ đồ.
  - Mở sơ đồ ở chế độ toàn màn hình hỗ trợ **kéo để di chuyển (pan)** và **phóng to/thu nhỏ (30%–400%)**.

### 4. Xuất PDF 2-pass Offline & HTML chuẩn in ấn
- **Mục lục trang 1 có thể click**: Pass 1 xuất PDF nháp và phân tích `/Dests` để lấy chính xác số trang của từng tiêu đề; Pass 2 điền số trang thật vào Mục lục trang đầu, đồng thời gắn liên kết nội bộ có thể click và bookmark PDF (`/Outlines`).
- **Tự động co giãn sơ đồ Mermaid theo khổ giấy**: Sơ đồ quá rộng hoặc quá cao tự động căn chỉnh vừa vặn trong vùng in A4 / Letter / Legal mà không bị cắt xén.
- **Tùy biến Header, Footer & Số trang**: Chỉnh trực tiếp ngay trong hộp thoại **Cài đặt xuất PDF** trong giao diện Studio hoặc qua VS Code Settings với các biến động (`{title}`, `{filename}`, `{date}`, `{page}`, `{total}`).
- **Giao diện PDF Sáng / Tối**: Chọn `light` để in ấn sắc nét hoặc `dark` đồng bộ phong cách Dark Studio.
- **Xuất HTML chuẩn in ấn**: Xuất file HTML độc lập, đầy đủ tài nguyên để mở trên trình duyệt hoặc lưu trữ.

### 5. Giao diện đa ngôn ngữ
Dropdown chọn ngôn ngữ có icon trực quan (icon quả địa cầu cho **English (`en`)**, icon cờ cho **Tiếng Việt (`vi`)** và **日本語 (`ja`)**) ngay trên thanh công cụ trên cùng, hoặc tự động nhận theo ngôn ngữ VS Code (`mdStudio.defaultLanguage = "auto"`).

---

## Cài đặt

### Cách 1: Cài từ file `.vsix` build sẵn (Khuyên dùng cho người dùng)
1. Tải trực tiếp file [`md-studio-1.1.1.vsix`](md-studio-1.1.1.vsix) từ repository này (hoặc từ mục **Releases**).
2. Trong VS Code, mở tab **Extensions** (`Ctrl+Shift+X`), nhấn biểu tượng `...` (Views and More Actions) → **Install from VSIX...**, sau đó chọn file `.vsix` vừa tải.
   - Hoặc cài qua dòng lệnh:
     ```bash
     code --install-extension md-studio-1.1.1.vsix
     ```

### Cách 2: Tự build từ mã nguồn (Dành cho nhà phát triển)
**Yêu cầu:** Node.js 18+ và npm. Để sử dụng tính năng xuất PDF và chạy E2E test, máy cần cài đặt sẵn Microsoft Edge, Google Chrome hoặc Chromium.

```bash
# 1. Clone repository
git clone https://github.com/ptdung91dev/md-studio.git
cd md-studio

# 2. Cài đặt dependencies
npm install

# 3. Copy thư viện vendor (marked, mermaid) & biên dịch TypeScript
npm run build

# 4. Chạy kiểm tra cú pháp, unit test và E2E xuất PDF thực tế
npm test

# 5. Đóng gói thành file .vsix
npm run package
```

Để chạy thử trực tiếp trong khi phát triển, hãy mở thư mục dự án bằng VS Code và nhấn `F5` (khởi chạy Extension Development Host).

---

## Lệnh & Cách sử dụng

| Lệnh (Command) | Tên hiển thị | Vị trí truy cập |
| :--- | :--- | :--- |
| `mdStudio.openInTab` | `MD Studio: Open in New Tab (MD-tab)` | Thanh tiêu đề Editor, Menu chuột phải tiêu đề Tab, Menu chuột phải Editor, Menu chuột phải file `.md` ở Explorer, Command Palette |
| `mdStudio.openInWindow` | `MD Studio: Open in New Window (MD-win)` | Thanh tiêu đề Editor, Menu chuột phải tiêu đề Tab, Menu chuột phải Editor, Menu chuột phải file `.md` ở Explorer, Command Palette |
| `mdStudio.openFile` | `MD Studio: Open Preview & Editor Studio` | Command Palette |
| `mdStudio.openFolder` | `MD Studio: Open Folder in Studio` | Menu chuột phải thư mục ở Explorer, Command Palette |
| `mdStudio.exportPdf` | `MD Studio: Export Markdown to PDF` | Thanh tiêu đề Editor, Menu chuột phải Editor, Menu chuột phải file `.md` ở Explorer, Command Palette |
| `mdStudio.exportHtml` | `MD Studio: Export Print-Ready HTML` | Command Palette |
| `mdStudio.editor` | Custom Editor (`*.md`, `*.markdown`) | Chuột phải vào file → **Open With...** → **MD Studio** |

---

## Phím tắt

| Phím tắt (Windows/Linux) | Phím tắt (macOS) | Chức năng |
| :--- | :--- | :--- |
| `Ctrl+F` | `Cmd+F` | Mở thanh Tìm kiếm *(tự điền từ đang bôi đen)* |
| `Ctrl+H` | `Cmd+H` | Mở thanh Tìm kiếm & Thay thế |
| `Enter` / `F3` | `Enter` / `F3` | Đi tới kết quả tiếp theo |
| `Shift+Enter` / `Shift+F3` | `Shift+Enter` / `Shift+F3` | Quay lại kết quả trước |
| `Ctrl+Alt+Enter` | `Cmd+Alt+Enter` | Thay thế tất cả *(trong ô Replace)* |
| `Alt+C` / `Alt+W` / `Alt+R` / `Alt+P` | `Alt+C` / `Alt+W` / `Alt+R` / `Alt+P` | Bật/tắt Match Case / Whole Word / Regex / Preserve Case |
| `Ctrl+S` | `Cmd+S` | Lưu file Markdown hiện tại |
| `Ctrl+Alt+P` | `Cmd+Alt+P` | Xuất Markdown sang PDF |
| `Ctrl+B` | `Cmd+B` | Đóng/mở thanh bên Local Files *(khi không focus ô soạn thảo)* |
| `Ctrl+Shift+O` | `Cmd+Shift+O` | Đóng/mở thanh bên Outline |
| `M` | `M` | Đóng/mở Document Minimap *(khi không ở trong ô nhập liệu/modal)* |
| `Ctrl+=` / `Ctrl+-` / `Ctrl+0` | `Cmd+=` / `Cmd+-` / `Cmd+0` | Phóng to / Thu nhỏ / Đặt lại 100% |
| `Tab` | `Tab` | Chèn 2 dấu cách trong trình soạn thảo Markdown |
| `Esc` | `Esc` | Đóng thanh Tìm kiếm, cửa sổ xem sơ đồ hoặc hộp thoại Cài đặt PDF |

---

## Cấu hình (Settings)

Tất cả cấu hình nằm trong nhóm `mdStudio.*` (các tùy chọn PDF cũng có thể chỉnh trực tiếp từ nút **Cài đặt PDF** trong Studio):

| Thiết lập | Kiểu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `mdStudio.defaultLanguage` | `"auto" \| "en" \| "ja" \| "vi"` | `"auto"` | Ngôn ngữ giao diện mặc định (`auto` tự nhận theo VS Code) |
| `mdStudio.folderScanMode` | `"current" \| "flat"` | `"flat"` | Chế độ quét Local Files mặc định (`current` = thư mục hiện tại, `flat` = gộp toàn bộ thư mục con) |
| `mdStudio.pdfTheme` | `"light" \| "dark"` | `"light"` | Giao diện trang PDF (`light` tối ưu in ấn, `dark` theo nền tối Studio) |
| `mdStudio.pdfFormat` | `"A4" \| "Letter" \| "Legal"` | `"A4"` | Khổ giấy khi xuất PDF |
| `mdStudio.pdfMarginMm` | `number` (`0`–`40`) | `14` | Lề trang tính bằng mm |
| `mdStudio.pdfIncludeToc` | `boolean` | `true` | Tạo trang 1 Mục lục kèm số trang và liên kết click được |
| `mdStudio.pdfShowHeader` | `boolean` | `true` | Hiển thị tiêu đề đầu trang (Header) |
| `mdStudio.pdfHeaderLeft` | `string` | `"{title}"` | Nội dung Header trái (hỗ trợ `{title}`, `{filename}`, `{date}`) |
| `mdStudio.pdfHeaderRight` | `string` | `"MD Studio"` | Nội dung Header phải (hỗ trợ `{title}`, `{filename}`, `{date}`) |
| `mdStudio.pdfShowFooter` | `boolean` | `true` | Hiển thị chân trang (Footer) |
| `mdStudio.pdfFooterLeft` | `string` | `""` | Nội dung Footer trái (hỗ trợ `{title}`, `{filename}`, `{date}`) |
| `mdStudio.pdfFooterRight` | `string` | `""` | Nội dung Footer phải (hỗ trợ `{title}`, `{filename}`, `{date}`) |
| `mdStudio.pdfShowPageNumber` | `boolean` | `true` | Hiển thị số trang trên PDF |
| `mdStudio.pdfPageNumberPosition` | `"footer-right" \| "footer-center" \| "footer-left" \| "header-right" \| "header-left"` | `"footer-right"` | Vị trí hiển thị số trang trong Header hoặc Footer |
| `mdStudio.pdfPageNumberFormat` | `string` | `"{page} / {total}"` | Định dạng số trang (hỗ trợ `{page}`, `{total}`) |
| `mdStudio.openPdfAfterExport` | `boolean` | `true` | Tự động mở file PDF sau khi xuất xong |
| `mdStudio.browserExecutablePath` | `string` | `""` | Đường dẫn tùy chỉnh tới Edge / Chrome / Chromium dùng để xuất PDF |

---

## Kiến trúc dự án

```text
md-studio/
├── src/
│   ├── extension.ts        # Điểm khởi chạy extension, đăng ký lệnh và quản lý phiên Studio
│   ├── studioProvider.ts   # Khung HTML Webview, CustomTextEditorProvider, giao tiếp file workspace
│   ├── markdownScanner.ts  # Quét file Markdown chế độ thư mục hiện tại / gộp đệ quy
│   ├── pdfExporter.ts      # Khởi chạy Edge/Chrome headless & xuất PDF 2-pass qua CDP
│   ├── cdpClient.ts        # WebSocket client thuần Node.js cho Chrome DevTools Protocol
│   ├── printHtml.ts        # Trình tạo HTML độc lập chuẩn in ấn & Mục lục trang 1
│   ├── pdfTocParser.ts     # Bộ phân tích PDF /Dests & /Outlines để ánh xạ số trang chính xác
│   ├── pdfSettings.ts      # Đọc/cập nhật cấu hình xuất PDF từ VS Code Settings
│   ├── hostI18n.ts         # Chuỗi ngôn ngữ EN / JA / VI phía extension host
│   └── pathUtils.ts        # Chuẩn hóa đường dẫn đa nền tảng
├── media/
│   ├── studio.js           # Controller webview (marked, mermaid, find/replace, minimap, zoom)
│   ├── studio.css          # Stylesheet giao diện kỹ thuật nền tối
│   ├── md-*.svg            # Bộ icon sáng/tối cho toolbar & context menu (MD, MD-tab, MD-win)
│   └── icon.png            # Biểu tượng extension
├── scripts/
│   ├── build.mjs           # Copy marked & mermaid vào media/vendor/ và chạy tsc
│   └── test.mjs            # Bộ kiểm thử cú pháp, unit test và E2E xuất PDF thật
├── CHANGELOG.md            # Ghi chú phát hành (Release Notes) cho từng phiên bản
├── package.json
├── tsconfig.json
└── .vscodeignore
```

---

## Yêu cầu trình duyệt khi xuất PDF

Tính năng xuất PDF tự động tìm kiếm **Microsoft Edge**, **Google Chrome** hoặc **Chromium** đã cài trên Windows, macOS hoặc Linux. Nếu trình duyệt được cài ở đường dẫn riêng, bạn có thể khai báo qua thiết lập `mdStudio.browserExecutablePath`.

---

## Giấy phép

Dự án được phát hành theo giấy phép [MIT License](LICENSE).
