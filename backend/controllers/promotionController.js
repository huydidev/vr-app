import { query } from '../config/db.js';

// GET /api/promotions (Admin Only)
export const getAllPromotions = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const promos = await query('SELECT * FROM KhuyenMai ORDER BY thoi_gian_tao DESC');
    res.json(promos);
  } catch (error) {
    console.error('Lỗi lấy danh sách khuyến mãi:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// POST /api/promotions (Admin Only)
export const createPromotion = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const { ma_code, giam_gia, ngay_bat_dau, ngay_het_han, ap_dung_cho_danh_muc, noi_dung, so_luong, kieu_khuyen_mai, giam_toi_da, dieu_kien_don_hang, dieu_kien_san_pham, hinh_anh_url, vi_tri_hinh_anh } = req.body;
    
    let final_ma_code = ma_code || '';
    if (!final_ma_code) {
      final_ma_code = 'AUTO_' + Date.now().toString().slice(-6);
    }

    // Kiểm tra trùng mã
    const existing = await query('SELECT id FROM KhuyenMai WHERE ma_code = ?', [final_ma_code]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Mã code này đã tồn tại' });
    }

    const id = 'KM' + Date.now().toString().slice(-6);
    const thoi_gian_tao = new Date().toISOString();

    await query(
      'INSERT INTO KhuyenMai (id, ma_code, giam_gia, ngay_bat_dau, ngay_het_han, thoi_gian_tao, ap_dung_cho_danh_muc, noi_dung, so_luong, kieu_khuyen_mai, giam_toi_da, dieu_kien_don_hang, dieu_kien_san_pham, hinh_anh_url, vi_tri_hinh_anh) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, final_ma_code.toUpperCase(), giam_gia, ngay_bat_dau || null, ngay_het_han, thoi_gian_tao, ap_dung_cho_danh_muc || null, noi_dung || null, so_luong || 0, kieu_khuyen_mai || 'CODE', giam_toi_da || 0, dieu_kien_don_hang || 0, dieu_kien_san_pham || 0, hinh_anh_url || null, vi_tri_hinh_anh || 'top']
    );

    res.status(201).json({ message: 'Tạo mã khuyến mãi thành công', id });
  } catch (error) {
    console.error('Lỗi tạo mã khuyến mãi:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// PUT /api/promotions/:id (Admin Only)
export const updatePromotion = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const { id } = req.params;
    const { ma_code, giam_gia, ngay_bat_dau, ngay_het_han, ap_dung_cho_danh_muc, noi_dung, so_luong, kieu_khuyen_mai, giam_toi_da, dieu_kien_don_hang, dieu_kien_san_pham, hinh_anh_url, vi_tri_hinh_anh } = req.body;

    let final_ma_code = ma_code || '';
    if (!final_ma_code) {
      final_ma_code = 'AUTO_' + id; 
    }

    // Kiểm tra trùng mã (trừ chính nó)
    const existing = await query('SELECT id FROM KhuyenMai WHERE ma_code = ? AND id != ?', [final_ma_code, id]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Mã code này đã tồn tại ở khuyến mãi khác' });
    }

    await query(
      'UPDATE KhuyenMai SET ma_code = ?, giam_gia = ?, ngay_bat_dau = ?, ngay_het_han = ?, ap_dung_cho_danh_muc = ?, noi_dung = ?, so_luong = ?, kieu_khuyen_mai = ?, giam_toi_da = ?, dieu_kien_don_hang = ?, dieu_kien_san_pham = ?, hinh_anh_url = ?, vi_tri_hinh_anh = ? WHERE id = ?',
      [final_ma_code.toUpperCase(), giam_gia, ngay_bat_dau || null, ngay_het_han, ap_dung_cho_danh_muc || null, noi_dung || null, so_luong || 0, kieu_khuyen_mai || 'CODE', giam_toi_da || 0, dieu_kien_don_hang || 0, dieu_kien_san_pham || 0, hinh_anh_url || null, vi_tri_hinh_anh || 'top', id]
    );

    res.json({ message: 'Cập nhật mã khuyến mãi thành công' });
  } catch (error) {
    console.error('Lỗi cập nhật mã khuyến mãi:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// DELETE /api/promotions/:id (Admin Only)
export const deletePromotion = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const { id } = req.params;
    
    await query('DELETE FROM KhuyenMai WHERE id = ?', [id]);
    res.json({ message: 'Đã xóa mã khuyến mãi' });
  } catch (error) {
    console.error('Lỗi xóa mã khuyến mãi:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// POST /api/promotions/validate (Public cho Client)
export const validatePromotion = async (req, res) => {
  try {
    const { ma_code, tong_tien } = req.body;
    
    if (!ma_code) {
      return res.status(400).json({ message: 'Vui lòng nhập mã code' });
    }

    const promos = await query('SELECT * FROM KhuyenMai WHERE ma_code = ?', [ma_code.toUpperCase()]);
    
    if (promos.length === 0) {
      return res.status(404).json({ message: 'Mã code không hợp lệ' });
    }

    const promo = promos[0];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expireDate = new Date(promo.ngay_het_han);

    if (promo.ngay_bat_dau) {
      const startDate = new Date(promo.ngay_bat_dau);
      if (startDate > today) {
        return res.status(400).json({ message: 'Mã code chưa đến ngày áp dụng' });
      }
    }

    if (expireDate < today) {
      return res.status(400).json({ message: 'Mã code đã hết hạn sử dụng' });
    }

    if (promo.dieu_kien_don_hang && tong_tien < promo.dieu_kien_don_hang) {
      return res.status(400).json({ message: `Đơn hàng phải từ ${promo.dieu_kien_don_hang.toLocaleString('vi-VN')}đ để áp dụng mã này` });
    }

    res.json({ message: 'Áp dụng mã thành công', giam_gia: promo.giam_gia, ma_code: promo.ma_code });
  } catch (error) {
    console.error('Lỗi kiểm tra mã khuyến mãi:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// GET /api/promotions/public (Khách hàng xem)
export const getPublicPromotions = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const promos = await query(`
      SELECT * FROM KhuyenMai 
      WHERE (ngay_het_han IS NULL OR ngay_het_han >= ?) 
      AND (ngay_bat_dau IS NULL OR ngay_bat_dau = '' OR ngay_bat_dau <= ?)
      ORDER BY thoi_gian_tao DESC
    `, [today, today]);
    res.json(promos);
  } catch (error) {
    console.error('Lỗi lấy khuyến mãi public:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// GET /api/promotions/for-user (Khách hàng đã đăng nhập xem, kèm trạng thái đã sử dụng)
export const getPromotionsForUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = new Date().toISOString().split('T')[0];
    
    // Lấy tất cả khuyến mãi công khai
    const promos = await query(`
      SELECT * FROM KhuyenMai 
      WHERE (ngay_het_han IS NULL OR ngay_het_han >= ?) 
      AND (ngay_bat_dau IS NULL OR ngay_bat_dau = '' OR ngay_bat_dau <= ?)
      ORDER BY thoi_gian_tao DESC
    `, [today, today]);

    // Lấy các mã mà user đã sử dụng (đã có trong DonHang, không tính bị hủy)
    const usedPromos = await query(`
      SELECT ma_khuyen_mai FROM DonHang 
      WHERE nguoi_dung_id = ? AND ma_khuyen_mai IS NOT NULL AND ma_khuyen_mai != '' AND trang_thai != 4
    `, [userId]);

    const usedCodes = new Set(usedPromos.map(p => p.ma_khuyen_mai.toUpperCase()));

    // Đánh dấu is_used
    const promosWithStatus = promos.map(p => ({
      ...p,
      is_used: usedCodes.has(p.ma_code.toUpperCase())
    }));

    res.json(promosWithStatus);
  } catch (error) {
    console.error('Lỗi lấy khuyến mãi cho user:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// GET /api/promotions/public/:id
export const getPublicPromotionById = async (req, res) => {
  try {
    const { id } = req.params;
    const promos = await query(`
      SELECT * FROM KhuyenMai 
      WHERE id = ?
    `, [id]);
    
    if (promos.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy khuyến mãi' });
    }
    
    res.json(promos[0]);
  } catch (error) {
    console.error('Lỗi lấy chi tiết khuyến mãi:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
