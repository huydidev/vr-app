import { query, execute } from '../config/db.js';

export const getProductTypes = async (req, res) => {
  try {
    const types = await query('SELECT * FROM LoaiSanPham ORDER BY id DESC');
    res.json(types);
  } catch (error) {
    console.error('Lỗi lấy danh sách Loại sản phẩm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const createProductType = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const { ten, mo_ta, hinh_anh_url } = req.body;
    if (!ten) {
      return res.status(400).json({ message: 'Vui lòng nhập tên Loại sản phẩm' });
    }

    const check = await query('SELECT * FROM LoaiSanPham WHERE ten = ?', [ten]);
    if (check.length > 0) {
      return res.status(400).json({ message: 'Tên loại sản phẩm đã tồn tại' });
    }

    const result = await execute(
      'INSERT INTO LoaiSanPham (ten, mo_ta, hinh_anh_url) VALUES (?, ?, ?)',
      [ten, mo_ta || '', hinh_anh_url || '']
    );

    res.status(201).json({ 
      message: 'Thêm Loại sản phẩm thành công',
      id: result.lastID,
      ten, 
      mo_ta, 
      hinh_anh_url 
    });
  } catch (error) {
    console.error('Lỗi thêm Loại sản phẩm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const updateProductType = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const { id } = req.params;
    const { ten, mo_ta, hinh_anh_url } = req.body;
    
    // Check if new name exists and is not the current one
    const check = await query('SELECT * FROM LoaiSanPham WHERE ten = ? AND id != ?', [ten, id]);
    if (check.length > 0) {
      return res.status(400).json({ message: 'Tên loại sản phẩm đã tồn tại' });
    }

    await execute(
      'UPDATE LoaiSanPham SET ten = ?, mo_ta = ?, hinh_anh_url = ? WHERE id = ?',
      [ten, mo_ta || '', hinh_anh_url || '', id]
    );
    res.json({ message: 'Cập nhật thành công' });
  } catch (error) {
    console.error('Lỗi cập nhật Loại sản phẩm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const deleteProductType = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const { id } = req.params;
    await execute('DELETE FROM LoaiSanPham WHERE id = ?', [id]);
    res.json({ message: 'Xoá thành công' });
  } catch (error) {
    console.error('Lỗi xoá Loại sản phẩm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
