import { execute } from './config/db.js';

async function updateDb() {
  try {
    console.log('Đang kiểm tra và cập nhật cấu trúc Database...');
    
    // Thêm các cột cho file mô hình 3D (Bỏ qua lỗi nếu cột đã tồn tại)
    try {
      await execute('ALTER TABLE SanPham ADD COLUMN mo_hinh_url TEXT DEFAULT ""');
      console.log('✅ Đã thêm cột mo_hinh_url');
    } catch (e) {
      if (e.message.includes('duplicate column')) {
        console.log('⚠️ Cột mo_hinh_url đã tồn tại');
      } else {
        throw e;
      }
    }

    try {
      await execute('ALTER TABLE SanPham ADD COLUMN ios_mo_hinh_url TEXT DEFAULT ""');
      console.log('✅ Đã thêm cột ios_mo_hinh_url');
    } catch (e) {
      if (e.message.includes('duplicate column')) {
        console.log('⚠️ Cột ios_mo_hinh_url đã tồn tại');
      } else {
        throw e;
      }
    }

    try {
      await execute('ALTER TABLE NguoiDung ADD COLUMN thoi_gian_tao DATETIME');
      console.log('✅ Đã thêm cột thoi_gian_tao vào NguoiDung');
    } catch (e) {
      if (e.message.includes('duplicate column')) {
        console.log('⚠️ Cột thoi_gian_tao đã tồn tại');
      } else {
        throw e;
      }
    }

    console.log('🎉 Cập nhật Database thành công!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi cập nhật Database:', error);
    process.exit(1);
  }
}

updateDb();
