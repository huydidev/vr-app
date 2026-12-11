# 🛋️ VRStore — Nền tảng Thương mại Điện tử Nội thất tích hợp 3D & AR/WebXR

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js%20%2F%20WebXR-R3F-black?logo=threedotjs&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express%205-339933?logo=nodedotjs&logoColor=white)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite&logoColor=white)

**VRStore** là ứng dụng web fullstack thương mại điện tử chuyên về **nội thất**, cho phép khách hàng không chỉ mua sắm trực tuyến mà còn **tương tác trực tiếp với sản phẩm 3D** (xoay, phóng to/thu nhỏ, đổi màu vật liệu theo thời gian thực) và **đặt thử sản phẩm vào không gian thật thông qua Thực tế tăng cường (AR / WebXR)** ngay trên trình duyệt di động. Hệ thống đi kèm trang **Quản trị (Admin Portal)** đầy đủ nghiệp vụ từ quản lý kho, nhập hàng theo lô, đơn hàng, bảo hành đến chat hỗ trợ khách hàng.

---

## ✨ Tính năng nổi bật

### 🛒 Phía Khách hàng (Client Storefront)
- **Trình diễn 3D & AR đa nền tảng:**
  - **Chế độ 3D (`@react-three/fiber` & `drei`):** Xem mô hình `.glb`, xoay 360°, ánh sáng môi trường (`Environment`) và đổi màu sắc chất liệu trực tiếp.
  - **Chế độ AR thông minh theo thiết bị:**
    - **iOS (Safari):** Tự động nhận diện thiết bị Apple để kích hoạt **Apple AR Quick Look** (`.usdz`) kèm Custom Action Banner (`/ar-banner/:id`) hỗ trợ nút **Thêm vào giỏ hàng** ngay trong không gian AR.
    - **Android / WebXR:** Sử dụng `@react-three/xr` với tính năng **Hit-Test** quét mặt sàn, cho phép đặt nhiều mô hình `.glb` và đổi màu trực tiếp trong không gian thực.
- **Mua sắm & Quản lý cá nhân:**
  - Duyệt danh mục, lọc sản phẩm, chọn biến thể/phân loại (kích thước, màu sắc, chất liệu).
  - Giỏ hàng, áp dụng mã khuyến mãi, sổ địa chỉ giao hàng, đặt hàng và theo dõi lịch sử đơn hàng.
- **Bảo hành & Hỗ trợ trực tuyến:**
  - Tra cứu bảo hành điện tử theo đơn hàng, gửi yêu cầu bảo hành kèm hình ảnh.
  - **Live Chat** (nút chat nổi ở góc màn hình) trao đổi trực tiếp với Admin.
- **Tin tức & Nội dung:** Trang Blog/Tin tức, chương trình khuyến mãi và các trang chính sách/hướng dẫn.

### 🛠️ Phía Quản trị (Admin Dashboard)
Được bảo vệ bởi xác thực JWT và phân quyền (`ProtectedRoute` với `role = 'admin'`):
- **Tổng quan & Báo cáo (`/admin`, `/admin/reports`):** Theo dõi doanh thu, đơn hàng, biểu đồ thống kê trực quan với Recharts.
- **Sản phẩm & Thuộc tính (`/admin/products`, `/admin/product-types`):** Thêm/sửa/xóa sản phẩm, upload ảnh & file mô hình 3D (`.glb`, `.usdz`, `.reality`), quản lý danh mục, loại sản phẩm, thuộc tính và theo dõi **lịch sử thay đổi giá** (`LichSuGia`).
- **Kho & Nhập hàng (`/admin/imports`):** Quản lý nhà cung cấp, tạo phiếu nhập hàng theo lô (`PhieuNhapHang`), theo dõi tồn kho và lịch sử nhập xuất.
- **Đơn hàng & Thanh toán (`/admin/orders`, `/admin/payments`):** Xử lý trạng thái đơn hàng, đối soát thanh toán.
- **Bảo hành & Chat (`/admin/warranties`, `/admin/chat`):** Tiếp nhận/cập nhật yêu cầu bảo hành và trả lời tin nhắn khách hàng tập trung.
- **Khách hàng, Khuyến mãi, CMS & Cài đặt:** Quản lý tài khoản khách hàng, tạo chiến dịch/mã giảm giá, soạn thảo bài viết (React Quill) và cấu hình thông tin cửa hàng.

---

## 🧰 Công nghệ sử dụng

| Tầng | Công nghệ |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, React Router v7, Tailwind CSS v4, shadcn/ui (Radix UI), Recharts, React Quill |
| **3D / AR / VR** | Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/xr` (v6), `@google/model-viewer` |
| **Backend** | Node.js (ES Modules), Express 5, Bcrypt, JSON Web Token (JWT), Multer (Upload tối đa 500MB) |
| **Database** | SQLite3 (bọc Promise `async/await` + auto-migration khi khởi động) |
| **Desktop (Tùy chọn)** | Electron (`electron.cjs`) |

---

## 📁 Cấu trúc thư mục

```text
vr-app/
├── backend/
│   ├── config/             # Kết nối SQLite & helper query/execute (db.js)
│   ├── controllers/        # Xử lý nghiệp vụ (auth, product, order, cart, import, warranty, chat, ...)
│   ├── middleware/         # Upload file ảnh & mô hình 3D (Multer)
│   ├── routes/             # Định tuyến API (/api/*)
│   ├── uploads/            # Lưu trữ file ảnh & 3D (.glb, .usdz) đã upload
│   └── index.js            # Entry point Express server & auto-migration
├── frontend/
│   ├── public/models/      # Mô hình 3D mẫu (.glb, .usdz)
│   ├── src/
│   │   ├── components/     # UI components (3D/AR viewers, ChatBox, Header, Footer, shadcn/ui)
│   │   ├── context/        # AuthContext quản lý phiên đăng nhập JWT
│   │   ├── layouts/        # ClientLayout & AdminLayout
│   │   ├── pages/
│   │   │   ├── auth/       # Login, Register
│   │   │   ├── client/     # Home, ProductList, ProductDetail, Cart, Checkout, Profile, ArBanner, ...
│   │   │   └── admin/      # Dashboard, ProductManage, ImportManage, OrderManage, WarrantyManage, ...
│   │   ├── App.jsx         # Khai báo toàn bộ routing
│   │   └── config.js       # Cấu hình API_URL
│   ├── electron.cjs        # Cấu hình chạy ứng dụng dưới dạng Electron
│   └── vite.config.js      # Cấu hình Vite & Tailwind CSS
└── database.db             # Cơ sở dữ liệu SQLite
```

---

## 🔌 Các nhóm API chính (`/api`)

- `/api/auth` — Đăng ký, đăng nhập, lấy thông tin user, đổi mật khẩu, quản lý khách hàng
- `/api/products`, `/api/product-types`, `/api/categories`, `/api/attributes` — Quản lý sản phẩm, biến thể, lịch sử giá & tồn kho
- `/api/imports` — Quản lý nhà cung cấp và phiếu nhập hàng theo lô
- `/api/cart`, `/api/orders`, `/api/addresses` — Giỏ hàng, đặt hàng, thống kê đơn hàng, sổ địa chỉ
- `/api/warranties` — Gửi và xử lý yêu cầu bảo hành
- `/api/promotions` — Quản lý và kiểm tra mã khuyến mãi
- `/api/posts` — Quản lý bài viết/tin tức (CMS)
- `/api/chat` — Nhắn tin hỗ trợ khách hàng ↔ Admin
- `/api/settings` — Cấu hình cửa hàng
- `/api/upload` — Upload hình ảnh và mô hình 3D

---

## 🚀 Hướng dẫn cài đặt & Chạy dự án

### Yêu cầu môi trường
- **Node.js** v20+ (khuyến nghị vì backend sử dụng `process.loadEnvFile()`)
- **npm**

### 1. Khởi chạy Backend
```bash
cd backend
npm install
npm run dev
```
> Server mặc định chạy tại `http://localhost:5000` (lắng nghe `0.0.0.0:5000` để thiết bị di động trong cùng mạng LAN có thể truy cập).

### 2. Khởi chạy Frontend
Mở một terminal mới:
```bash
cd frontend
npm install
npm run dev
```
> Giao diện web chạy tại `http://localhost:5173`.

### 3. Biến môi trường

- **Backend (`backend/.env`):**
  ```env
  PORT=5000
  JWT_SECRET=your_secret_key

  # Tùy chọn Production (Turso Cloud SQLite - giữ dữ liệu bền vững trên Render)
  # Nếu bỏ trống, hệ thống tự dùng SQLite local (database.db)
  TURSO_DATABASE_URL=libsql://your-db-name.turso.io
  TURSO_AUTH_TOKEN=your_turso_auth_token

  # Tùy chọn Production (Cloudinary - lưu ảnh & file 3D .glb/.usdz)
  # Nếu bỏ trống, hệ thống tự lưu vào thư mục backend/uploads/
  CLOUDINARY_CLOUD_NAME=your_cloud_name
  CLOUDINARY_API_KEY=your_api_key
  CLOUDINARY_API_SECRET=your_api_secret
  ```
- **Frontend (`frontend/.env`):**
  ```env
  VITE_API_URL=http://localhost:5000
  ```

### 4. Tài khoản Demo (tự động khởi tạo khi DB trống)
- **Admin:** SĐT `0999999999` — Mật khẩu `admin123`
- **Khách hàng:** SĐT `0911111111` — Mật khẩu `user123`

> **Lưu ý khi test AR trên điện thoại:** Trình duyệt di động yêu cầu kết nối **HTTPS** để cấp quyền camera cho WebXR / AR. Bạn có thể dùng **ngrok** trỏ về cổng `5173` (đã hỗ trợ cấu hình trong `frontend/vite.config.js`) và cập nhật `VITE_API_URL` tương ứng.
