// GET /api/orders (Admin Only)
export const getAllOrders = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const orders = await query(`
      SELECT 
        d.id, d.tong_tien, d.phuong_thuc_thanh_toan, d.trang_thai, d.thoi_gian_tao,
        dc.nguoi_nhan, dc.so_dien_thoai, dc.so_nha_ten_duong,
        nd.ho_ten as ten_nguoi_dung
      FROM DonHang d
      JOIN DiaChi dc ON d.dia_chi_id = dc.id
      JOIN NguoiDung nd ON d.nguoi_dung_id = nd.id
      ORDER BY d.thoi_gian_tao DESC
    `);

    res.json(orders);
  } catch (error) {
    console.error('Lỗi lấy tất cả đơn hàng:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// PUT /api/orders/:id/status (Admin Only)
export const updateOrderStatus = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const { id } = req.params;
    const { trang_thai } = req.body;

    if (!trang_thai || typeof trang_thai !== 'number') {
      return res.status(400).json({ message: 'Trạng thái không hợp lệ' });
    }

    const orders = await query('SELECT id FROM DonHang WHERE id = ?', [id]);
    if (orders.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    }

    await execute('UPDATE DonHang SET trang_thai = ? WHERE id = ?', [trang_thai, id]);
    
    res.json({ message: 'Cập nhật trạng thái thành công' });
  } catch (error) {
    console.error('Lỗi cập nhật trạng thái đơn hàng:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
