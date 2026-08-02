import { execute, query } from './config/db.js';

async function migrate() {
  console.log('Bắt đầu migrate CSDL cho Giỏ hàng và Đơn hàng...');
  
  try {
    // 1. Migrate ChiTietGioHang
    // Cần tạo bảng mới với id là PRIMARY KEY để cho phép 1 sản phẩm có nhiều phân loại khác nhau
    console.log('Migrating ChiTietGioHang...');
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
    
    // Copy dữ liệu cũ
    await execute(`
      INSERT INTO ChiTietGioHang_new (gio_hang_id, san_pham_id, so_luong, thoi_gian_them)
      SELECT gio_hang_id, san_pham_id, so_luong, thoi_gian_them FROM ChiTietGioHang
    `);
    
    // Drop bảng cũ và đổi tên bảng mới
    await execute('DROP TABLE ChiTietGioHang');
    await execute('ALTER TABLE ChiTietGioHang_new RENAME TO ChiTietGioHang');
    console.log('Đã cập nhật ChiTietGioHang.');

    // 2. Migrate ChiTietDonHang
    console.log('Migrating ChiTietDonHang...');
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

    // Copy dữ liệu cũ
    await execute(`
      INSERT INTO ChiTietDonHang_new (don_hang_id, san_pham_id, so_luong, gia_nhap_luc_mua, gia_luc_mua)
      SELECT don_hang_id, san_pham_id, so_luong, gia_nhap_luc_mua, gia_luc_mua FROM ChiTietDonHang
    `);

    // Drop bảng cũ và đổi tên bảng mới
    await execute('DROP TABLE ChiTietDonHang');
    await execute('ALTER TABLE ChiTietDonHang_new RENAME TO ChiTietDonHang');
    console.log('Đã cập nhật ChiTietDonHang.');

    console.log('Hoàn tất Migrate!');
    process.exit(0);
  } catch (error) {
    console.error('Lỗi khi migrate:', error);
    process.exit(1);
  }
}

migrate();
