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
import promotionRoutes from './routes/promotionRoutes.js';
import attributeRoutes from './routes/attributeRoutes.js';
import productTypeRoutes from './routes/productTypeRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import addressRoutes from './routes/addressRoutes.js';
import warrantyRoutes from './routes/warrantyRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import importRoutes from './routes/importRoutes.js';
import { execute, query } from './config/db.js';
import { initBaseDatabase } from './config/initDb.js';

await initBaseDatabase();

query("SELECT name FROM sqlite_master WHERE type='table'").then(rows => {
  console.log("====== TABLES IN DB ======");
  console.log(rows.map(r => r.name).join(', '));
  console.log("==========================");
}).catch(console.error);

// Auto-migration (JS Thinking: Tự động chạy một lần lúc khởi động)
execute(`
  CREATE TABLE IF NOT EXISTS ThuocTinhSanPham (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    loai VARCHAR(50) NOT NULL,
    ten VARCHAR(100) NOT NULL,
    gia_tri VARCHAR(255)
  )
`).then(() => console.log('Đã tự động tạo bảng ThuocTinhSanPham')).catch(console.error);

execute(`
  CREATE TABLE IF NOT EXISTS LoaiSanPham (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ten VARCHAR(100) UNIQUE NOT NULL,
    mo_ta TEXT,
    hinh_anh_url VARCHAR(255)
  )
`).then(() => console.log('Đã tự động tạo bảng LoaiSanPham')).catch(console.error);

execute(`
  CREATE TABLE IF NOT EXISTS DanhMucSanPham (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ten VARCHAR(100) UNIQUE NOT NULL,
    mo_ta TEXT,
    hinh_anh_url VARCHAR(255)
  )
`).then(() => console.log('Đã tự động tạo bảng DanhMucSanPham')).catch(console.error);

execute("ALTER TABLE ThuocTinhSanPham ADD COLUMN loai_sp_ten VARCHAR(100)")
  .then(() => console.log('Đã tự động thêm cột loai_sp_ten vào bảng ThuocTinhSanPham'))
  .catch(err => { if (err.message && !err.message.includes('duplicate column name')) console.log(err.message); });

execute("ALTER TABLE SanPham ADD COLUMN ds_kich_thuoc TEXT")
  .then(() => console.log('Đã tự động thêm cột ds_kich_thuoc vào bảng SanPham'))
  .catch(err => { if (err.message && !err.message.includes('duplicate column name')) console.log(err.message); });

execute("ALTER TABLE SanPham ADD COLUMN loai_san_pham VARCHAR(100)")
  .then(() => console.log('Đã tự động thêm cột loai_san_pham vào bảng SanPham'))
  .catch(err => { if (err.message && !err.message.includes('duplicate column name')) console.log(err.message); });

execute("ALTER TABLE SanPham ADD COLUMN ds_mau_sac TEXT")
  .then(() => console.log('Đã tự động thêm cột ds_mau_sac vào bảng SanPham'))
  .catch(err => { if (err.message && !err.message.includes('duplicate column name')) console.log(err.message); });

execute("ALTER TABLE SanPham ADD COLUMN ds_chat_lieu TEXT")
  .then(() => console.log('Đã tự động thêm cột ds_chat_lieu vào bảng SanPham'))
  .catch(err => { if (err.message && !err.message.includes('duplicate column name')) console.log(err.message); });

execute("ALTER TABLE SanPham ADD COLUMN ds_phan_loai TEXT")
  .then(() => console.log('Đã tự động thêm cột ds_phan_loai vào bảng SanPham'))
  .catch(err => { if (err.message && !err.message.includes('duplicate column name')) console.log(err.message); });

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

execute("ALTER TABLE SanPham ADD COLUMN ds_hinh_anh TEXT DEFAULT '[]'")
  .then(() => console.log('Đã tự động thêm cột ds_hinh_anh vào bảng SanPham'))
  .catch((err) => {
    if (err.message && !err.message.includes('duplicate column name')) {
      console.log('Lưu ý auto-migration ds_hinh_anh SanPham:', err.message);
    }
  });

execute("ALTER TABLE BaiViet ADD COLUMN ds_hinh_anh TEXT DEFAULT '[]'")
  .then(() => console.log('Đã tự động thêm cột ds_hinh_anh vào bảng BaiViet'))
  .catch((err) => {
    if (err.message && !err.message.includes('duplicate column name')) {
      console.log('Lưu ý auto-migration ds_hinh_anh BaiViet:', err.message);
    }
  });

execute("ALTER TABLE BaiViet ADD COLUMN tom_tat TEXT")
  .then(() => console.log('Đã tự động thêm cột tom_tat vào bảng BaiViet'))
  .catch((err) => {
    if (err.message && !err.message.includes('duplicate column name')) {
      console.log('Lưu ý auto-migration tom_tat BaiViet:', err.message);
    }
  });

execute("ALTER TABLE BaiViet ADD COLUMN hien_thi_home INTEGER DEFAULT 0")
  .then(() => console.log('Đã tự động thêm cột hien_thi_home vào bảng BaiViet'))
  .catch((err) => {
    if (err.message && !err.message.includes('duplicate column name')) {
      console.log('Lưu ý auto-migration hien_thi_home BaiViet:', err.message);
    }
  });

execute("ALTER TABLE DonHang ADD COLUMN ma_khuyen_mai VARCHAR(50)")
  .then(() => console.log('Đã tự động thêm cột ma_khuyen_mai vào bảng DonHang'))
  .catch((err) => {
    if (err.message && !err.message.includes('duplicate column name')) {
      console.log('Lưu ý auto-migration ma_khuyen_mai DonHang:', err.message);
    }
  });

execute("ALTER TABLE SanPham ADD COLUMN gia_nhap INTEGER DEFAULT 0")
  .then(() => console.log('Đã tự động thêm cột gia_nhap vào bảng SanPham'))
  .catch((err) => {
    if (err.message && !err.message.includes('duplicate column name')) {
      console.log('Lưu ý auto-migration gia_nhap SanPham:', err.message);
    }
  });

execute("ALTER TABLE SanPham ADD COLUMN bao_hanh INTEGER DEFAULT 0")
  .then(() => console.log('Đã tự động thêm cột bao_hanh vào bảng SanPham'))
  .catch((err) => {
    if (err.message && !err.message.includes('duplicate column name')) {
      console.log('Lưu ý auto-migration bao_hanh SanPham:', err.message);
    }
  });

execute(`
  CREATE TABLE IF NOT EXISTS BaoHanh (
    id VARCHAR(50) PRIMARY KEY,
    don_hang_id VARCHAR(50) NOT NULL,
    san_pham_id VARCHAR(20) NOT NULL,
    phan_loai TEXT,
    ngay_mua DATETIME DEFAULT CURRENT_TIMESTAMP,
    ngay_kich_hoat DATETIME,
    thoi_han_thang INTEGER NOT NULL,
    FOREIGN KEY (don_hang_id) REFERENCES DonHang(id) ON DELETE CASCADE,
    FOREIGN KEY (san_pham_id) REFERENCES SanPham(id)
  )
`).then(() => console.log('Đã kiểm tra/tạo bảng BaoHanh'))
  .catch(err => console.log('Lỗi tạo bảng BaoHanh:', err.message));

execute(`
  CREATE TABLE IF NOT EXISTS YeuCauBaoHanh (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bao_hanh_id VARCHAR(50) NOT NULL,
    nguoi_dung_id INTEGER NOT NULL,
    hinh_anh_url TEXT,
    ghi_chu_khach_hang TEXT,
    trang_thai INTEGER DEFAULT 1,
    ghi_chu_admin TEXT,
    thoi_gian_tao DATETIME DEFAULT CURRENT_TIMESTAMP,
    thoi_gian_cap_nhat DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bao_hanh_id) REFERENCES BaoHanh(id) ON DELETE CASCADE,
    FOREIGN KEY (nguoi_dung_id) REFERENCES NguoiDung(id) ON DELETE CASCADE
  )
`).then(() => console.log('Đã kiểm tra/tạo bảng YeuCauBaoHanh'))
  .catch(err => console.log('Lỗi tạo bảng YeuCauBaoHanh:', err.message));

execute(`
  CREATE TABLE IF NOT EXISTS TinNhan (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nguoi_dung_id TEXT NOT NULL,
    nguoi_gui_id TEXT NOT NULL,
    loai_tin_nhan TEXT DEFAULT 'TEXT',
    noi_dung TEXT NOT NULL,
    du_lieu_kem_theo TEXT,
    da_doc INTEGER DEFAULT 0,
    thoi_gian_tao DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (nguoi_dung_id) REFERENCES NguoiDung(id) ON DELETE CASCADE
  )
`).then(() => console.log('Đã kiểm tra/tạo bảng TinNhan'))
  .catch(err => console.log('Lỗi tạo bảng TinNhan:', err.message));

execute("ALTER TABLE ChiTietDonHang ADD COLUMN gia_nhap_luc_mua INTEGER DEFAULT 0")
  .then(() => console.log('Đã tự động thêm cột gia_nhap_luc_mua vào bảng ChiTietDonHang'))
  .catch((err) => {
    if (err.message && !err.message.includes('duplicate column name') && !err.message.includes('no such table')) {
      console.log('Lưu ý auto-migration gia_nhap_luc_mua ChiTietDonHang:', err.message);
    }
  });

execute(`
  CREATE TABLE IF NOT EXISTS sanphamcuthe (
    ma VARCHAR(50) PRIMARY KEY,
    san_pham_id VARCHAR(20) NOT NULL,
    thoi_gian_tao DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (san_pham_id) REFERENCES SanPham(id) ON DELETE CASCADE
  )
`).then(() => {
  console.log('Đã kiểm tra/tạo bảng sanphamcuthe');
}).catch(err => {
  console.log('Lưu ý auto-migration sanphamcuthe:', err.message);
});

execute(`
  CREATE TABLE IF NOT EXISTS KhuyenMai (
    id TEXT PRIMARY KEY,
    ma_code TEXT UNIQUE NOT NULL,
    giam_gia INTEGER NOT NULL,
    ngay_het_han TEXT,
    thoi_gian_tao DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`).then(() => {
  console.log('Đã kiểm tra/tạo bảng KhuyenMai');
  const alters = [
    'ALTER TABLE KhuyenMai ADD COLUMN ap_dung_cho_danh_muc TEXT',
    'ALTER TABLE KhuyenMai ADD COLUMN noi_dung TEXT',
    'ALTER TABLE KhuyenMai ADD COLUMN so_luong INTEGER DEFAULT 0',
    'ALTER TABLE KhuyenMai ADD COLUMN kieu_khuyen_mai TEXT DEFAULT "CODE"',
    'ALTER TABLE KhuyenMai ADD COLUMN giam_toi_da INTEGER DEFAULT 0',
    'ALTER TABLE KhuyenMai ADD COLUMN ngay_bat_dau TEXT',
    'ALTER TABLE KhuyenMai ADD COLUMN dieu_kien_don_hang INTEGER DEFAULT 0',
    'ALTER TABLE KhuyenMai ADD COLUMN dieu_kien_san_pham INTEGER DEFAULT 0',
    'ALTER TABLE KhuyenMai ADD COLUMN hinh_anh_url TEXT',
    'ALTER TABLE KhuyenMai ADD COLUMN vi_tri_hinh_anh TEXT DEFAULT "top"'
  ];
  alters.forEach(query => {
    execute(query).catch(err => {
      if (err.message && !err.message.includes('duplicate column name') && !err.message.includes('no such table')) {
        console.log('Lưu ý auto-migration KhuyenMai:', err.message);
      }
    });
  });
}).catch(console.error);

// Recreate LichSuGia for both gia_nhap and gia_ban if not exists
execute(`
  CREATE TABLE IF NOT EXISTS LichSuGia (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    san_pham_id TEXT NOT NULL,
    gia_nhap_cu INTEGER DEFAULT 0,
    gia_nhap_moi INTEGER DEFAULT 0,
    gia_ban_cu INTEGER NOT NULL,
    gia_ban_moi INTEGER NOT NULL,
    nguoi_doi TEXT,
    thoi_gian DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(san_pham_id) REFERENCES SanPham(id) ON DELETE CASCADE
  )
`).then(() => console.log('Đã kiểm tra/tạo bảng LichSuGia (bao gồm giá nhập và giá bán)')).catch(console.error);

execute(`
  CREATE TABLE IF NOT EXISTS LichSuNhapHang (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    san_pham_id TEXT NOT NULL,
    phan_loai_ten TEXT,
    so_luong_nhap INTEGER NOT NULL,
    so_luong_con_lai INTEGER NOT NULL DEFAULT 0,
    gia_nhap INTEGER NOT NULL DEFAULT 0,
    nguoi_nhap TEXT,
    thoi_gian DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(san_pham_id) REFERENCES SanPham(id) ON DELETE CASCADE
  )
`).then(() => {
  console.log('Đã tự động tạo bảng LichSuNhapHang');
  
  execute("ALTER TABLE LichSuNhapHang ADD COLUMN so_luong_con_lai INTEGER NOT NULL DEFAULT 0")
    .then(() => {
      console.log('Đã tự động thêm cột so_luong_con_lai vào bảng LichSuNhapHang');
      return execute("UPDATE LichSuNhapHang SET so_luong_con_lai = so_luong_nhap WHERE so_luong_con_lai = 0");
    })
    .catch((err) => {
      if (err.message && !err.message.includes('duplicate column name')) {
        console.log('Lưu ý auto-migration so_luong_con_lai LichSuNhapHang:', err.message);
      }
    });

  execute("ALTER TABLE LichSuNhapHang ADD COLUMN gia_nhap INTEGER NOT NULL DEFAULT 0")
    .then(() => console.log('Đã tự động thêm cột gia_nhap vào bảng LichSuNhapHang'))
    .catch((err) => {
      if (err.message && !err.message.includes('duplicate column name')) {
        console.log('Lưu ý auto-migration gia_nhap LichSuNhapHang:', err.message);
      }
    });

  execute("ALTER TABLE LichSuNhapHang ADD COLUMN nha_cung_cap_id INTEGER")
    .then(() => console.log('Đã tự động thêm cột nha_cung_cap_id vào bảng LichSuNhapHang'))
    .catch(() => {});

  execute("ALTER TABLE LichSuNhapHang ADD COLUMN nha_cung_cap_ten TEXT")
    .then(() => console.log('Đã tự động thêm cột nha_cung_cap_ten vào bảng LichSuNhapHang'))
    .catch(() => {});
    
  execute("ALTER TABLE LichSuNhapHang ADD COLUMN phieu_nhap_id INTEGER")
    .then(() => console.log('Đã tự động thêm cột phieu_nhap_id vào bảng LichSuNhapHang'))
    .catch(() => {});

}).catch(console.error);

execute(`
  CREATE TABLE IF NOT EXISTS PhieuNhapHang (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nha_cung_cap_id INTEGER,
    nha_cung_cap_ten TEXT,
    nguoi_nhap TEXT,
    tong_tien INTEGER DEFAULT 0,
    tong_so_luong INTEGER DEFAULT 0,
    ghi_chu TEXT,
    thoi_gian_tao DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`).then(async () => {
  console.log('Đã kiểm tra/tạo bảng PhieuNhapHang');
  // Auto-migration: Group legacy LichSuNhapHang records into PhieuNhapHang based on identical thoi_gian & nguoi_nhap
  setTimeout(async () => {
    try {
      const legacyRecords = await query('SELECT * FROM LichSuNhapHang WHERE phieu_nhap_id IS NULL');
      if (legacyRecords.length > 0) {
        console.log(`Đang nhóm ${legacyRecords.length} dòng dữ liệu nhập cũ thành các Phiếu Nhập...`);
        
        const groups = {};
        for (const record of legacyRecords) {
          // Grouping key
          const key = `${record.thoi_gian}_${record.nguoi_nhap || ''}_${record.nha_cung_cap_id || ''}`;
          if (!groups[key]) {
            groups[key] = {
              nha_cung_cap_id: record.nha_cung_cap_id || null,
              nha_cung_cap_ten: record.nha_cung_cap_ten || '',
              nguoi_nhap: record.nguoi_nhap || 'Hệ thống',
              tong_tien: 0,
              tong_so_luong: 0,
              thoi_gian_tao: record.thoi_gian,
              items: []
            };
          }
          groups[key].tong_tien += (record.gia_nhap || 0) * (record.so_luong_nhap || 0);
          groups[key].tong_so_luong += (record.so_luong_nhap || 0);
          groups[key].items.push(record.id);
        }
        
        for (const key in groups) {
          const group = groups[key];
          const phieuNhapResult = await execute(
            'INSERT INTO PhieuNhapHang (nha_cung_cap_id, nha_cung_cap_ten, nguoi_nhap, tong_tien, tong_so_luong, ghi_chu, thoi_gian_tao) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [group.nha_cung_cap_id, group.nha_cung_cap_ten, group.nguoi_nhap, group.tong_tien, group.tong_so_luong, 'Tự động tạo từ dữ liệu cũ', group.thoi_gian_tao]
          );
          const phieuId = phieuNhapResult.lastID;
          for (const itemId of group.items) {
            await execute('UPDATE LichSuNhapHang SET phieu_nhap_id = ? WHERE id = ?', [phieuId, itemId]);
          }
        }
        console.log('Hoàn tất nhóm dữ liệu Phiếu Nhập cũ.');
      }
    } catch (err) {
      console.error('Lỗi khi auto-migration Phiếu Nhập:', err);
    }
  }, 2000);
}).catch(console.error);


execute(`
  CREATE TABLE IF NOT EXISTS NhaCungCap (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ten TEXT NOT NULL,
    so_dien_thoai TEXT,
    email TEXT,
    dia_chi TEXT,
    ghi_chu TEXT,
    thoi_gian_tao DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`).then(() => console.log('Đã kiểm tra/tạo bảng NhaCungCap')).catch(console.error);

execute("ALTER TABLE LichSuGia ADD COLUMN phan_loai_ten TEXT")
  .then(() => console.log('Đã tự động thêm cột phan_loai_ten vào bảng LichSuGia'))
  .catch((err) => {
    if (err.message && !err.message.includes('duplicate column name')) {
      console.log('Lưu ý auto-migration phan_loai_ten LichSuGia:', err.message);
    }
  });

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

// Xóa dữ liệu mẫu nếu có
execute("DELETE FROM KhuyenMai WHERE id = 'KM_TEST'").catch(() => {});
execute("DELETE FROM SanPham WHERE id = 'SP_TEST'").catch(() => {});

// Cần thiết để lấy __dirname trong ES Module
execute(`
  ALTER TABLE DiaChi ADD COLUMN is_hidden BOOLEAN DEFAULT 0
`).then(() => console.log('Đã tự động thêm cột is_hidden vào bảng DiaChi')).catch(() => {});

// Tự động Migrate thêm cột phan_loai và sửa Primary Key cho Giỏ hàng / Đơn hàng
const migrateCartOrder = async () => {
  try {
    await execute('ALTER TABLE ChiTietGioHang ADD COLUMN phan_loai VARCHAR(255)');
    console.log('Đã thêm phan_loai vào ChiTietGioHang');
    // Drop PK for ChiTietGioHang by recreating
    await execute(`
      CREATE TABLE ChiTietGioHang_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        gio_hang_id VARCHAR(20),
        san_pham_id VARCHAR(20),
        phan_loai VARCHAR(255),
        so_luong INTEGER NOT NULL DEFAULT 1,
        thoi_gian_them DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (gio_hang_id) REFERENCES GioHang(id) ON DELETE CASCADE,
        FOREIGN KEY (san_pham_id) REFERENCES SanPham(id) ON DELETE CASCADE
      )
    `);
    await execute('INSERT INTO ChiTietGioHang_new (gio_hang_id, san_pham_id, phan_loai, so_luong, thoi_gian_them) SELECT gio_hang_id, san_pham_id, phan_loai, so_luong, thoi_gian_them FROM ChiTietGioHang');
    await execute('DROP TABLE ChiTietGioHang');
    await execute('ALTER TABLE ChiTietGioHang_new RENAME TO ChiTietGioHang');
  } catch(e) {}
  
  try {
    await execute('ALTER TABLE ChiTietDonHang ADD COLUMN phan_loai VARCHAR(255)');
    console.log('Đã thêm phan_loai vào ChiTietDonHang');
    // Drop PK for ChiTietDonHang by recreating
    await execute(`
      CREATE TABLE ChiTietDonHang_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        don_hang_id VARCHAR(50) NOT NULL,
        san_pham_id VARCHAR(20) NOT NULL,
        phan_loai VARCHAR(255),
        so_luong INTEGER NOT NULL,
        gia_nhap_luc_mua INTEGER DEFAULT 0,
        gia_luc_mua INTEGER NOT NULL,
        FOREIGN KEY (don_hang_id) REFERENCES DonHang(id) ON DELETE CASCADE,
        FOREIGN KEY (san_pham_id) REFERENCES SanPham(id)
      )
    `);
    await execute('INSERT INTO ChiTietDonHang_new (don_hang_id, san_pham_id, phan_loai, so_luong, gia_nhap_luc_mua, gia_luc_mua) SELECT don_hang_id, san_pham_id, phan_loai, so_luong, gia_nhap_luc_mua, gia_luc_mua FROM ChiTietDonHang');
    await execute('DROP TABLE ChiTietDonHang');
    await execute('ALTER TABLE ChiTietDonHang_new RENAME TO ChiTietDonHang');
  } catch(e) {}
};
migrateCartOrder();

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
app.use(express.json({ limit: '20mb' }));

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
app.use('/api/promotions', promotionRoutes);
app.use('/api/attributes', attributeRoutes);
app.use('/api/product-types', productTypeRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/warranties', warrantyRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/imports', importRoutes);
app.get("/api/message", async (req, res) => {
  try {
    const tables = await query("SELECT name FROM sqlite_master WHERE type='table'");
    const schema = {};
    for (const t of tables) {
      const cols = await query(`PRAGMA table_info(${t.name})`);
      schema[t.name] = cols;
    }
    res.json(schema);
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});

// Bắt mọi lỗi và trả về dạng JSON thay vì HTML
app.use((err, req, res, next) => {
  console.error('Lỗi hệ thống (Global Error Handler):', err);
  res.status(500).json({ 
    message: err.message || 'Lỗi hệ thống không xác định',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(
    `Server đang chạy ở đây nè nhưng đừng có DDOS nhó: http://0.0.0.0:${PORT}`,
  );
});
