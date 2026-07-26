import { query, execute } from '../config/db.js';

// Hàm tạo mã Sản phẩm ngẫu nhiên (SP000001)
const generateProductId = async () => {
  const products = await query('SELECT id FROM SanPham ORDER BY id DESC LIMIT 1');
  if (products.length === 0) return 'SP000001';
  
  const lastId = products[0].id; // vd: SP000001
  const numberPart = parseInt(lastId.substring(2), 10);
  const nextNumber = numberPart + 1;
  return `SP${nextNumber.toString().padStart(6, '0')}`;
};

// GET /api/products
export const getAllProducts = async (req, res) => {
  try {
    const searchQuery = req.query.q || '';
    let products;
    if (searchQuery) {
      products = await query('SELECT * FROM SanPham WHERE ten LIKE ? ORDER BY thoi_gian_tao DESC', [`%${searchQuery}%`]);
    } else {
      products = await query('SELECT * FROM SanPham ORDER BY thoi_gian_tao DESC');
    }
    res.json(products);
  } catch (error) {
    console.error('Lỗi lấy danh sách sản phẩm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// GET /api/products/:id
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const products = await query('SELECT * FROM SanPham WHERE id = ?', [id]);
    
    if (products.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }
    
    res.json(products[0]);
  } catch (error) {
    console.error('Lỗi lấy chi tiết sản phẩm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// POST /api/products (Admin Only)
export const createProduct = async (req, res) => {
  try {
    // Chỉ Admin mới được thêm
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const { ten, mo_ta, gia, danh_muc, hinh_anh_url, has_3d, mo_hinh_url, ios_mo_hinh_url, ton_kho } = req.body;

    if (!ten || gia === undefined) {
      return res.status(400).json({ message: 'Vui lòng nhập tên và giá sản phẩm' });
    }

    await execute('BEGIN EXCLUSIVE TRANSACTION');
    try {
      const newId = await generateProductId();
      await execute(
        'INSERT INTO SanPham (id, ten, mo_ta, gia, danh_muc, hinh_anh_url, has_3d, mo_hinh_url, ios_mo_hinh_url, ton_kho) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [newId, ten, mo_ta || '', gia, danh_muc || 'Khác', hinh_anh_url || '', has_3d ? 1 : 0, mo_hinh_url || '', ios_mo_hinh_url || '', ton_kho !== undefined ? ton_kho : 10]
      );
      await execute('COMMIT');
      res.status(201).json({ message: 'Thêm sản phẩm thành công', id: newId });
    } catch (txErr) {
      await execute('ROLLBACK');
      throw txErr;
    }

  } catch (error) {
    console.error('Lỗi thêm sản phẩm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// PUT /api/products/:id (Admin Only)
export const updateProduct = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const { id } = req.params;
    const { ten, mo_ta, gia, danh_muc, hinh_anh_url, has_3d, mo_hinh_url, ios_mo_hinh_url, ton_kho } = req.body;

    const products = await query('SELECT * FROM SanPham WHERE id = ?', [id]);
    if (products.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    await execute(
      'UPDATE SanPham SET ten = ?, mo_ta = ?, gia = ?, danh_muc = ?, hinh_anh_url = ?, has_3d = ?, mo_hinh_url = ?, ios_mo_hinh_url = ?, ton_kho = ? WHERE id = ?',
      [
        ten || products[0].ten,
        mo_ta !== undefined ? mo_ta : products[0].mo_ta,
        gia !== undefined ? gia : products[0].gia,
        danh_muc || products[0].danh_muc,
        hinh_anh_url !== undefined ? hinh_anh_url : products[0].hinh_anh_url,
        has_3d !== undefined ? (has_3d ? 1 : 0) : products[0].has_3d,
        mo_hinh_url !== undefined ? mo_hinh_url : products[0].mo_hinh_url,
        ios_mo_hinh_url !== undefined ? ios_mo_hinh_url : products[0].ios_mo_hinh_url,
        ton_kho !== undefined ? ton_kho : (products[0].ton_kho !== undefined ? products[0].ton_kho : 10),
        id
      ]
    );

    res.json({ message: 'Cập nhật sản phẩm thành công' });
  } catch (error) {
    console.error('Lỗi cập nhật sản phẩm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// DELETE /api/products/:id (Admin Only)
export const deleteProduct = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const { id } = req.params;
    
    const products = await query('SELECT * FROM SanPham WHERE id = ?', [id]);
    if (products.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    await execute('DELETE FROM SanPham WHERE id = ?', [id]);
    res.json({ message: 'Xoá sản phẩm thành công' });
  } catch (error) {
    console.error('Lỗi xoá sản phẩm:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
