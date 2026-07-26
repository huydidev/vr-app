import { execute } from './config/db.js';

async function initCart() {
  try {
    console.log('Bắt đầu khởi tạo bảng Giỏ Hàng...');

    // Xóa bảng cũ nếu có để tránh sai lệch schema
    await execute('DROP TABLE IF EXISTS ChiTietGioHang');
    await execute('DROP TABLE IF EXISTS GioHang');

    // Tạo bảng GioHang
    await execute(`
      CREATE TABLE GioHang (
        id VARCHAR(20) PRIMARY KEY,
        nguoi_dung_id VARCHAR(20) NOT NULL,
        tong_tien INTEGER DEFAULT 0,
        thoi_gian_tao DATETIME DEFAULT CURRENT_TIMESTAMP,
        thoi_gian_cap_nhat DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (nguoi_dung_id) REFERENCES NguoiDung(id) ON DELETE CASCADE
      )
    `);
    console.log('Đã tạo bảng GioHang.');

    // Tạo bảng ChiTietGioHang
    await execute(`
      CREATE TABLE ChiTietGioHang (
        gio_hang_id VARCHAR(20),
        san_pham_id VARCHAR(20),
        so_luong INTEGER NOT NULL DEFAULT 1,
        thoi_gian_them DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (gio_hang_id, san_pham_id),
        FOREIGN KEY (gio_hang_id) REFERENCES GioHang(id) ON DELETE CASCADE,
        FOREIGN KEY (san_pham_id) REFERENCES SanPham(id) ON DELETE CASCADE
      )
    `);
    console.log('Đã tạo bảng ChiTietGioHang.');

    console.log('Khởi tạo Giỏ Hàng hoàn tất!');
    process.exit(0);
  } catch (error) {
    console.error('Lỗi khởi tạo Giỏ Hàng:', error);
    process.exit(1);
  }
}

initCart();
