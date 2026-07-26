import { execute } from './config/db.js';
import bcrypt from 'bcrypt';

async function migrate() {
  try {
    console.log('Bắt đầu cập nhật CSDL...');
    
    // 1. Thêm cột role vào bảng NguoiDung
    try {
      await execute(`ALTER TABLE NguoiDung ADD COLUMN role VARCHAR(20) DEFAULT 'user'`);
      console.log('Đã thêm cột role vào bảng NguoiDung.');
    } catch (err) {
      if (err.message.includes('duplicate column name')) {
        console.log('Cột role đã tồn tại, bỏ qua.');
      } else {
        throw err;
      }
    }

    // 2. Tạo một tài khoản Admin mặc định
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    try {
      // Dùng cú pháp INSERT IGNORE hoặc kiểm tra tồn tại (trong SQLite là INSERT OR IGNORE)
      await execute(
        `INSERT OR IGNORE INTO NguoiDung (id, mat_khau, ho_ten, so_dien_thoai, role) 
         VALUES (?, ?, ?, ?, ?)`,
        ['U_ADMIN', hashedPassword, 'Quản Trị Viên', '0999999999', 'admin']
      );
      console.log('Đã khởi tạo tài khoản Admin (SĐT: 0999999999, Pass: admin123).');
    } catch (err) {
      console.error('Lỗi tạo tài khoản admin:', err);
    }
    
    console.log('Cập nhật CSDL hoàn tất!');
    process.exit(0);
  } catch (error) {
    console.error('Lỗi khi migrate:', error);
    process.exit(1);
  }
}

migrate();
