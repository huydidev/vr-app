import { execute } from './config/db.js';

async function initProducts() {
  try {
    console.log('Bắt đầu khởi tạo bảng Sản phẩm...');

    // Xoá bảng cũ (nếu có) do sai lệch schema ở lần chạy trước
    await execute('DROP TABLE IF EXISTS SanPham');
    
    // 1. Tạo bảng SanPham (nếu chưa có)
    await execute(`
      CREATE TABLE IF NOT EXISTS SanPham (
        id VARCHAR(20) PRIMARY KEY,
        ten VARCHAR(255) NOT NULL,
        mo_ta TEXT,
        gia INTEGER NOT NULL DEFAULT 0,
        danh_muc VARCHAR(100),
        hinh_anh_url TEXT,
        has_3d BOOLEAN DEFAULT 0,
        thoi_gian_tao DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Đã tạo bảng SanPham.');

    // 2. Dữ liệu giả định (Mock Data)
    const mockProducts = [
      {
        id: 'SP000001',
        name: "Sofa Milano",
        price: 15000000,
        category: "Phòng khách",
        thumbnail: "public/ptc/images.jpg",
        has3D: 1,
      },
      {
        id: 'SP000002',
        name: "Bàn ăn gỗ sồi",
        price: 8500000,
        category: "Phòng ăn",
        thumbnail: "/images/table.jpg",
        has3D: 1,
      },
      {
        id: 'SP000003',
        name: "Giường ngủ Bắc Âu",
        price: 12000000,
        category: "Phòng ngủ",
        thumbnail: "/images/bed.jpg",
        has3D: 0,
      },
      {
        id: 'SP000004',
        name: "Kệ sách gỗ thông",
        price: 4500000,
        category: "Phòng khách",
        thumbnail: "/images/shelf.jpg",
        has3D: 0,
      },
      {
        id: 'SP000005',
        name: "Ghế văn phòng ergonomic",
        price: 6800000,
        category: "Phòng làm việc",
        thumbnail: "/images/chair.jpg",
        has3D: 1,
      },
      {
        id: 'SP000006',
        name: "Tủ quần áo 4 cánh",
        price: 18000000,
        category: "Phòng ngủ",
        thumbnail: "/images/wardrobe.jpg",
        has3D: 0,
      },
    ];

    // 3. Thêm dữ liệu mẫu vào DB (chỉ thêm nếu chưa tồn tại mã SP)
    for (const p of mockProducts) {
      await execute(`
        INSERT OR IGNORE INTO SanPham (id, ten, gia, danh_muc, hinh_anh_url, has_3d, mo_ta)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [p.id, p.name, p.price, p.category, p.thumbnail, p.has3D, 'Mô tả chi tiết đang cập nhật...']);
    }

    console.log('Đã thêm dữ liệu mẫu vào bảng SanPham.');
    console.log('Khởi tạo Sản phẩm hoàn tất!');
    process.exit(0);

  } catch (error) {
    console.error('Lỗi khởi tạo Sản phẩm:', error);
    process.exit(1);
  }
}

initProducts();
