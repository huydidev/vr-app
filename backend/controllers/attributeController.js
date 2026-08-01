import { query, execute } from '../config/db.js';

export const getAttributes = async (req, res) => {
  try {
    const { loai, loai_sp_ten } = req.query; // 'kich_thuoc', 'mau_sac', 'chat_lieu'
    
    let attrs = [];
    if (loai && loai_sp_ten) {
      attrs = await query('SELECT * FROM ThuocTinhSanPham WHERE loai = ? AND loai_sp_ten = ?', [loai, loai_sp_ten]);
    } else if (loai) {
      attrs = await query('SELECT * FROM ThuocTinhSanPham WHERE loai = ? AND (loai_sp_ten IS NULL OR loai_sp_ten = "")', [loai]);
    } else if (loai_sp_ten) {
      attrs = await query('SELECT * FROM ThuocTinhSanPham WHERE loai_sp_ten = ?', [loai_sp_ten]);
    } else {
      attrs = await query('SELECT * FROM ThuocTinhSanPham WHERE loai_sp_ten IS NULL OR loai_sp_ten = ""');
    }
    
    res.json(attrs);
  } catch (error) {
    console.error('Lỗi lấy danh sách thuộc tính:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const createAttribute = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const { loai, ten, gia_tri, loai_sp_ten } = req.body;
    if (!loai || !ten) {
      return res.status(400).json({ message: 'Vui lòng nhập loại và tên thuộc tính' });
    }

    const result = await execute(
      'INSERT INTO ThuocTinhSanPham (loai, ten, gia_tri, loai_sp_ten) VALUES (?, ?, ?, ?)',
      [loai, ten, gia_tri || '', loai_sp_ten || '']
    );

    res.status(201).json({ 
      message: 'Thêm thuộc tính thành công',
      id: result.lastID,
      loai, 
      ten, 
      gia_tri,
      loai_sp_ten
    });
  } catch (error) {
    console.error('Lỗi thêm thuộc tính:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const updateAttribute = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const { id } = req.params;
    const { ten, gia_tri, loai_sp_ten } = req.body;
    
    if (!ten) {
      return res.status(400).json({ message: 'Vui lòng nhập tên thuộc tính' });
    }

    await execute(
      'UPDATE ThuocTinhSanPham SET ten = ?, gia_tri = ?, loai_sp_ten = ? WHERE id = ?',
      [ten, gia_tri || '', loai_sp_ten || '', id]
    );
    res.json({ message: 'Cập nhật thành công' });
  } catch (error) {
    console.error('Lỗi cập nhật thuộc tính:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const deleteAttribute = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const { id } = req.params;
    await execute('DELETE FROM ThuocTinhSanPham WHERE id = ?', [id]);
    res.json({ message: 'Xoá thuộc tính thành công' });
  } catch (error) {
    console.error('Lỗi xoá thuộc tính:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
