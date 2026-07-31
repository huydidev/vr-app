import { execute } from './config/db.js';

async function initOrder() {
  try {
    console.log('Bắt đầu khởi tạo các bảng Đơn Hàng & Địa Chỉ...');

    // Xóa bảng cũ nếu cần thiết (để dev/test tiện lợi)
    await execute('DROP TABLE IF EXISTS ChiTietDonHang');
    await execute('DROP TABLE IF EXISTS DonHang');
    await execute('DROP TABLE IF EXISTS DiaChi');

    // Tạo bảng DiaChi (UUID)
    await execute(`
      CREATE TABLE DiaChi (
        id VARCHAR(50) PRIMARY KEY,
        nguoi_dung_id VARCHAR(20) NOT NULL,
        nguoi_nhan VARCHAR(100) NOT NULL,
        so_dien_thoai VARCHAR(20) NOT NULL,
        so_nha_ten_duong TEXT NOT NULL,
        phuong_xa VARCHAR(100),
        quan_huyen VARCHAR(100),
        tinh_thanh VARCHAR(100),
        la_mac_dinh BOOLEAN DEFAULT 0,
        FOREIGN KEY (nguoi_dung_id) REFERENCES NguoiDung(id) ON DELETE CASCADE
      )
    `);
    console.log('Đã tạo bảng DiaChi.');

    // Tạo bảng DonHang (UUID)
    // trang_thai: 1=Chờ xác nhận, 2=Đang giao, 3=Hoàn tất, 4=Đã hủy
    // phuong_thuc_thanh_toan: 1=COD, 2=Chuyển khoản, 3=Thẻ tín dụng
    await execute(`
      CREATE TABLE DonHang (
        id VARCHAR(50) PRIMARY KEY,
        nguoi_dung_id VARCHAR(20) NOT NULL,
        dia_chi_id VARCHAR(50) NOT NULL,
        tong_tien INTEGER NOT NULL,
        phuong_thuc_thanh_toan INTEGER DEFAULT 1,
        trang_thai INTEGER DEFAULT 1,
        thoi_gian_tao DATETIME DEFAULT CURRENT_TIMESTAMP,
        thoi_gian_cap_nhat DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (nguoi_dung_id) REFERENCES NguoiDung(id),
        FOREIGN KEY (dia_chi_id) REFERENCES DiaChi(id)
      )
    `);
    console.log('Đã tạo bảng DonHang.');

    // Tạo bảng ChiTietDonHang
    await execute(`
      CREATE TABLE ChiTietDonHang (
        don_hang_id VARCHAR(50) NOT NULL,
        san_pham_id VARCHAR(20) NOT NULL,
        so_luong INTEGER NOT NULL,
        gia_nhap_luc_mua INTEGER DEFAULT 0,
        gia_luc_mua INTEGER NOT NULL,
        PRIMARY KEY (don_hang_id, san_pham_id),
        FOREIGN KEY (don_hang_id) REFERENCES DonHang(id) ON DELETE CASCADE,
        FOREIGN KEY (san_pham_id) REFERENCES SanPham(id)
      )
    `);
    console.log('Đã tạo bảng ChiTietDonHang.');

    console.log('Khởi tạo Database Đơn Hàng hoàn tất!');
  } catch (error) {
    console.error('Lỗi khởi tạo DB Đơn Hàng:', error);
  }
}

initOrder();
