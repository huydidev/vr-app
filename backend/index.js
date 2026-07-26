import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import postRoutes from './routes/postRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import { execute, query } from './config/db.js';

// Auto-migration (JS Thinking: Tự động chạy một lần lúc khởi động)
execute("ALTER TABLE SanPham ADD COLUMN ton_kho INTEGER DEFAULT 10")
  .then(() => console.log('Đã tự động thêm cột ton_kho vào bảng SanPham (Auto-migration)'))
  .catch((err) => {
    // Bỏ qua lỗi nếu cột đã tồn tại
    if (err.message && !err.message.includes('duplicate column name')) {
      console.log('Lưu ý auto-migration ton_kho:', err.message);
    }
  });

execute("ALTER TABLE NguoiDung ADD COLUMN thoi_gian_tao DATETIME")
  .then(() => console.log('Đã tự động thêm cột thoi_gian_tao vào bảng NguoiDung'))
  .catch((err) => {
    if (err.message && !err.message.includes('duplicate column name')) {
      console.log('Lưu ý auto-migration thoi_gian_tao:', err.message);
    }
  });

execute(`
  CREATE TABLE IF NOT EXISTS KhuyenMai (
    id TEXT PRIMARY KEY,
    ma_code TEXT UNIQUE NOT NULL,
    giam_gia INTEGER NOT NULL,
    ngay_het_han TEXT,
    thoi_gian_tao DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`).then(() => console.log('Đã kiểm tra/tạo bảng KhuyenMai')).catch(console.error);

execute(`
  CREATE TABLE IF NOT EXISTS BaiViet (
    id TEXT PRIMARY KEY,
    tieu_de TEXT NOT NULL,
    noi_dung TEXT,
    danh_muc TEXT,
    hinh_anh_url TEXT,
    thoi_gian_tao DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`).then(() => console.log('Đã kiểm tra/tạo bảng BaiViet')).catch(console.error);

execute(`
  CREATE TABLE IF NOT EXISTS CaiDat (
    key TEXT PRIMARY KEY,
    value TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`).then(async () => {
  console.log('Đã kiểm tra/tạo bảng CaiDat');
  // Chèn dữ liệu mặc định nếu bảng trống
  const settings = await query("SELECT COUNT(*) as count FROM CaiDat");
  if (settings[0].count === 0) {
    const defaultSettings = [
      ['store_name', 'VRStore Vietnam'],
      ['store_address', '123 Đường Nguyễn Văn Linh, Quận 7, TP.HCM'],
      ['store_phone', '0901234567'],
      ['store_email', 'contact@vrstore.vn'],
      ['shipping_fee', '30000'],
      ['enable_cod', 'true'],
      ['enable_bank', 'true']
    ];
    for (const [key, value] of defaultSettings) {
      await execute("INSERT INTO CaiDat (key, value) VALUES (?, ?)", [key, value]);
    }
    console.log('Đã thêm dữ liệu cấu hình mặc định vào bảng CaiDat');
  }
}).catch(console.error);

// Cần thiết để lấy __dirname trong ES Module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load biến môi trường từ file .env (Tính năng mới của Node 20+)
try {
  process.loadEnvFile();
} catch (error) {
  console.log('Không tìm thấy file .env hoặc đang chạy ở môi trường khác');
}

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Phục vụ các file tĩnh trong thư mục uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/settings', settingsRoutes);

app.get("/api/message", (req, res) => {
  res.json({ message: "Hello mấy ní! Đây là API từ backend đã cài nè" });
});

// Bắt mọi lỗi và trả về dạng JSON thay vì HTML
app.use((err, req, res, next) => {
  console.error('Lỗi hệ thống (Global Error Handler):', err);
  res.status(500).json({ 
    message: err.message || 'Lỗi hệ thống không xác định',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

app.listen(PORT, () => {
  console.log(
    `Server đang chạy ở đây nè nhưng đừng có DDOS nhó: http://localhost:${PORT}`,
  );
});
