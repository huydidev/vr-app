import bcrypt from 'bcrypt';
import { execute, query } from './db.js';

export const initBaseDatabase = async () => {
  try {
    await execute(`
      CREATE TABLE IF NOT EXISTS NguoiDung (
        id VARCHAR(20) PRIMARY KEY,
        mat_khau VARCHAR(255) NOT NULL,
        ho_ten VARCHAR(100) NOT NULL,
        so_dien_thoai VARCHAR(20) UNIQUE NOT NULL,
        role VARCHAR(20) DEFAULT 'user',
        thoi_gian_tao DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await execute(`
      CREATE TABLE IF NOT EXISTS SanPham (
        id VARCHAR(20) PRIMARY KEY,
        ten VARCHAR(255) NOT NULL,
        mo_ta TEXT,
        gia_nhap INTEGER DEFAULT 0,
        gia INTEGER NOT NULL DEFAULT 0,
        danh_muc VARCHAR(100),
        loai_san_pham VARCHAR(100),
        hinh_anh_url TEXT,
        has_3d BOOLEAN DEFAULT 0,
        mo_hinh_url TEXT,
        ios_mo_hinh_url TEXT,
        ton_kho INTEGER DEFAULT 10,
        bao_hanh INTEGER DEFAULT 0,
        ds_hinh_anh TEXT DEFAULT '[]',
        ds_kich_thuoc TEXT DEFAULT '[]',
        ds_mau_sac TEXT DEFAULT '[]',
        ds_chat_lieu TEXT DEFAULT '[]',
        ds_phan_loai TEXT DEFAULT '[]',
        thoi_gian_tao DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await execute(`
      CREATE TABLE IF NOT EXISTS GioHang (
        id VARCHAR(20) PRIMARY KEY,
        nguoi_dung_id VARCHAR(20) NOT NULL,
        tong_tien INTEGER DEFAULT 0,
        thoi_gian_tao DATETIME DEFAULT CURRENT_TIMESTAMP,
        thoi_gian_cap_nhat DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (nguoi_dung_id) REFERENCES NguoiDung(id) ON DELETE CASCADE
      )
    `);

    await execute(`
      CREATE TABLE IF NOT EXISTS ChiTietGioHang (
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

    await execute(`
      CREATE TABLE IF NOT EXISTS DiaChi (
        id VARCHAR(50) PRIMARY KEY,
        nguoi_dung_id VARCHAR(20) NOT NULL,
        nguoi_nhan VARCHAR(100) NOT NULL,
        so_dien_thoai VARCHAR(20) NOT NULL,
        so_nha_ten_duong TEXT NOT NULL,
        phuong_xa VARCHAR(100),
        quan_huyen VARCHAR(100),
        tinh_thanh VARCHAR(100),
        la_mac_dinh BOOLEAN DEFAULT 0,
        is_hidden BOOLEAN DEFAULT 0,
        FOREIGN KEY (nguoi_dung_id) REFERENCES NguoiDung(id) ON DELETE CASCADE
      )
    `);

    await execute(`
      CREATE TABLE IF NOT EXISTS DonHang (
        id VARCHAR(50) PRIMARY KEY,
        nguoi_dung_id VARCHAR(20) NOT NULL,
        dia_chi_id VARCHAR(50) NOT NULL,
        tong_tien INTEGER NOT NULL,
        phuong_thuc_thanh_toan INTEGER DEFAULT 1,
        trang_thai INTEGER DEFAULT 1,
        ma_khuyen_mai VARCHAR(50),
        thoi_gian_tao DATETIME DEFAULT CURRENT_TIMESTAMP,
        thoi_gian_cap_nhat DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (nguoi_dung_id) REFERENCES NguoiDung(id),
        FOREIGN KEY (dia_chi_id) REFERENCES DiaChi(id)
      )
    `);

    await execute(`
      CREATE TABLE IF NOT EXISTS ChiTietDonHang (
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

    // Seed tài khoản Admin & User demo nếu chưa có
    const existingAdmin = await query("SELECT id FROM NguoiDung WHERE id = 'U_ADMIN' OR so_dien_thoai = '0999999999'");
    if (existingAdmin.length === 0) {
      const adminHash = await bcrypt.hash('admin123', 10);
      await execute(
        'INSERT OR IGNORE INTO NguoiDung (id, mat_khau, ho_ten, so_dien_thoai, role) VALUES (?, ?, ?, ?, ?)',
        ['U_ADMIN', adminHash, 'Quản Trị Viên', '0999999999', 'admin']
      );
      console.log('Đã seed tài khoản Admin mặc định (0999999999 / admin123).');
    }

    const existingUser = await query("SELECT id FROM NguoiDung WHERE so_dien_thoai = '0911111111'");
    if (existingUser.length === 0) {
      const userHash = await bcrypt.hash('user123', 10);
      await execute(
        'INSERT OR IGNORE INTO NguoiDung (id, mat_khau, ho_ten, so_dien_thoai, role) VALUES (?, ?, ?, ?, ?)',
        ['U0000001', userHash, 'Khách Hàng Demo', '0911111111', 'user']
      );
      console.log('Đã seed tài khoản Khách hàng demo (0911111111 / user123).');
    }

    // Seed sản phẩm 3D mẫu nếu bảng SanPham đang trống
    const productCount = await query('SELECT COUNT(*) as count FROM SanPham');
    if (productCount[0]?.count === 0) {
      const sampleProducts = [
        [
          'SP000001',
          'Sofa Da Bò Milano 3D',
          'Sofa da bò cao cấp phong cách Ý, hỗ trợ xem 3D và đặt thử AR trong không gian phòng khách.',
          11000000,
          15900000,
          'Phòng khách',
          'Sofa',
          '/ptc/images.jpg',
          1,
          '/models/sofadabo.glb',
          '/models/sofadabo.usdz',
          12,
          24,
        ],
        [
          'SP000002',
          'Ghế Sofa Bắc Âu Couch 3D',
          'Thiết kế tối giản Scandinavian, khung gỗ tự nhiên kết hợp nệm êm ái, hỗ trợ AR/WebXR.',
          6500000,
          9800000,
          'Phòng khách',
          'Sofa',
          '/ptc/images.jpg',
          1,
          '/models/couch.glb',
          '/models/couch.usdz',
          15,
          12,
        ],
      ];

      for (const p of sampleProducts) {
        await execute(
          `INSERT OR IGNORE INTO SanPham
           (id, ten, mo_ta, gia_nhap, gia, danh_muc, loai_san_pham, hinh_anh_url, has_3d, mo_hinh_url, ios_mo_hinh_url, ton_kho, bao_hanh)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          p
        );
      }
      console.log('Đã seed sản phẩm 3D mẫu vào SanPham.');
    }
  } catch (err) {
    console.error('Lỗi khi khởi tạo database cơ bản:', err);
  }
};
