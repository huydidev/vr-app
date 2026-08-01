import { query, execute } from '../config/db.js';

export const getCategories = async (req, res) => {
  try {
    const categories = await query('SELECT * FROM DanhMucSanPham ORDER BY id DESC');
    res.json(categories);
  } catch (error) {
    console.error('Lỗi lấy danh sách Danh mục:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const createCategory = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const { ten, mo_ta, hinh_anh_url } = req.body;
    if (!ten) {
      return res.status(400).json({ message: 'Vui lòng nhập tên Danh mục' });
    }

    const check = await query('SELECT * FROM DanhMucSanPham WHERE ten = ?', [ten]);
    if (check.length > 0) {
      return res.status(400).json({ message: 'Tên danh mục đã tồn tại' });
    }

    const result = await execute(
      'INSERT INTO DanhMucSanPham (ten, mo_ta, hinh_anh_url) VALUES (?, ?, ?)',
      [ten, mo_ta || '', hinh_anh_url || '']
    );

    res.status(201).json({ 
      message: 'Thêm Danh mục thành công',
      id: result.lastID,
      ten, 
      mo_ta, 
      hinh_anh_url 
    });
  } catch (error) {
    console.error('Lỗi thêm Danh mục:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const updateCategory = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const { id } = req.params;
    const { ten, mo_ta, hinh_anh_url } = req.body;
    
    const check = await query('SELECT * FROM DanhMucSanPham WHERE ten = ? AND id != ?', [ten, id]);
    if (check.length > 0) {
      return res.status(400).json({ message: 'Tên danh mục đã tồn tại' });
    }

    await execute(
      'UPDATE DanhMucSanPham SET ten = ?, mo_ta = ?, hinh_anh_url = ? WHERE id = ?',
      [ten, mo_ta || '', hinh_anh_url || '', id]
    );
    res.json({ message: 'Cập nhật thành công' });
  } catch (error) {
    console.error('Lỗi cập nhật Danh mục:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const { id } = req.params;
    await execute('DELETE FROM DanhMucSanPham WHERE id = ?', [id]);
    res.json({ message: 'Xoá thành công' });
  } catch (error) {
    console.error('Lỗi xoá Danh mục:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
