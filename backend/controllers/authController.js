import { query, execute } from '../config/db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

// Sử dụng biến môi trường hoặc fallback
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key_123!';

// Hàm tạo mã User ngẫu nhiên (U0000001) - Đã được gọi bên trong Transaction
const generateUserId = async () => {
  const users = await query("SELECT id FROM NguoiDung WHERE id LIKE 'U%' AND id NOT LIKE '%NaN%' AND id != 'U_ADMIN' ORDER BY CAST(SUBSTR(id, 2) AS INTEGER) DESC LIMIT 1");
  if (users.length === 0) return 'U0000001';
  
  const lastId = users[0].id; // vd: U0000001
  const numberPart = parseInt(lastId.substring(1), 10);
  const nextNumber = numberPart + 1;
  return `U${nextNumber.toString().padStart(7, '0')}`;
};

export const register = async (req, res) => {
  const { ho_ten, so_dien_thoai, mat_khau } = req.body;

  if (!ho_ten || !so_dien_thoai || !mat_khau) {
    return res.status(400).json({ message: 'Vui lòng điền đủ thông tin' });
  }

  try {
    // Kiểm tra SĐT đã tồn tại chưa (Không cần khóa ở đây để tránh nghẽn)
    const existingUsers = await query('SELECT * FROM NguoiDung WHERE so_dien_thoai = ?', [so_dien_thoai]);
    if (existingUsers.length > 0) {
      return res.status(400).json({ message: 'Số điện thoại này đã được đăng ký' });
    }

    // Mã hoá mật khẩu
    const hashedPassword = await bcrypt.hash(mat_khau, 10);

    // Mở Transaction độc quyền để sinh ID và thêm vào cơ sở dữ liệu (chống Race Condition)
    await execute('BEGIN EXCLUSIVE TRANSACTION');

    try {
      const newId = await generateUserId();

      await execute(
        'INSERT INTO NguoiDung (id, mat_khau, ho_ten, so_dien_thoai, role) VALUES (?, ?, ?, ?, ?)',
        [newId, hashedPassword, ho_ten, so_dien_thoai, 'user']
      );

      await execute('COMMIT');
      res.status(201).json({ message: 'Đăng ký thành công', id: newId });
    } catch (txErr) {
      await execute('ROLLBACK');
      throw txErr;
    }
  } catch (error) {
    console.error('Lỗi khi đăng ký:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const login = async (req, res) => {
  const { so_dien_thoai, mat_khau } = req.body;

  if (!so_dien_thoai || !mat_khau) {
    return res.status(400).json({ message: 'Vui lòng cung cấp số điện thoại và mật khẩu' });
  }

  try {
    // 1. Tìm user
    const users = await query('SELECT * FROM NguoiDung WHERE so_dien_thoai = ?', [so_dien_thoai]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Sai số điện thoại hoặc mật khẩu' });
    }

    const user = users[0];

    // 2. Kiểm tra mật khẩu
    const isMatch = await bcrypt.compare(mat_khau, user.mat_khau);
    if (!isMatch) {
      return res.status(401).json({ message: 'Sai số điện thoại hoặc mật khẩu' });
    }

    // 3. Tạo JWT Token
    const token = jwt.sign(
      { id: user.id, role: user.role, ho_ten: user.ho_ten },
      JWT_SECRET,
      { expiresIn: '7d' } // Token sống 7 ngày
    );

    // Xoá field mật khẩu trước khi trả về
    delete user.mat_khau;

    res.json({ message: 'Đăng nhập thành công', token, user });
  } catch (error) {
    console.error('Lỗi khi đăng nhập:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const getMe = async (req, res) => {
  // Hàm này giả định đã có Middleware checkToken đặt req.user
  try {
    const users = await query('SELECT id, ho_ten, so_dien_thoai, role FROM NguoiDung WHERE id = ?', [req.user.id]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    }
    res.json({ user: users[0] });
  } catch (error) {
    console.error('Lỗi lấy thông tin:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// PUT /api/auth/profile
export const updateProfile = async (req, res) => {
  try {
    const { ho_ten } = req.body;
    if (!ho_ten) {
      return res.status(400).json({ message: 'Họ tên không được để trống' });
    }

    await execute('UPDATE NguoiDung SET ho_ten = ? WHERE id = ?', [ho_ten, req.user.id]);
    res.json({ message: 'Cập nhật thông tin thành công' });
  } catch (error) {
    console.error('Lỗi cập nhật profile:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// PUT /api/auth/password
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Vui lòng điền đủ thông tin mật khẩu' });
    }

    const users = await query('SELECT mat_khau FROM NguoiDung WHERE id = ?', [req.user.id]);
    if (users.length === 0) return res.status(404).json({ message: 'Không tìm thấy user' });

    const isMatch = await bcrypt.compare(currentPassword, users[0].mat_khau);
    if (!isMatch) {
      return res.status(400).json({ message: 'Mật khẩu hiện tại không đúng' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await execute('UPDATE NguoiDung SET mat_khau = ? WHERE id = ?', [hashedPassword, req.user.id]);

    res.json({ message: 'Đổi mật khẩu thành công' });
  } catch (error) {
    console.error('Lỗi đổi mật khẩu:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// GET /api/users/customers (Admin Only)
export const getAllCustomers = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const customers = await query(`
      SELECT 
        n.id, n.ho_ten, n.so_dien_thoai, n.role, n.thoi_gian_tao,
        COALESCE(SUM(d.tong_tien), 0) as tong_chi_tieu
      FROM NguoiDung n
      LEFT JOIN DonHang d ON n.id = d.nguoi_dung_id AND d.trang_thai = 3
      WHERE n.role = 'user'
      GROUP BY n.id
      ORDER BY n.thoi_gian_tao DESC
    `);
    res.json(customers);
  } catch (error) {
    console.error('Lỗi lấy danh sách khách hàng:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// PUT /api/users/customers/:id (Admin Only)
export const updateCustomer = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const { id } = req.params;
    const { ho_ten, so_dien_thoai, mat_khau } = req.body;
    
    if (!ho_ten || !so_dien_thoai) {
      return res.status(400).json({ message: 'Thiếu thông tin bắt buộc' });
    }

    if (mat_khau && mat_khau.trim() !== '') {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(mat_khau, salt);
      await execute('UPDATE NguoiDung SET ho_ten = ?, so_dien_thoai = ?, mat_khau = ? WHERE id = ? AND role = "user"', [ho_ten, so_dien_thoai, hashedPassword, id]);
    } else {
      await execute('UPDATE NguoiDung SET ho_ten = ?, so_dien_thoai = ? WHERE id = ? AND role = "user"', [ho_ten, so_dien_thoai, id]);
    }
    
    res.json({ message: 'Cập nhật thành công' });
  } catch (error) {
    console.error('Lỗi cập nhật khách hàng:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// Middleware kiểm tra Token
export const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'Không có quyền truy cập, vui lòng đăng nhập' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { id, role, ho_ten }
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token không hợp lệ hoặc đã hết hạn' });
  }
};
