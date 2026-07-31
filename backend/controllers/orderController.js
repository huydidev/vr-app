import crypto from 'crypto';
import { query, execute } from '../config/db.js';

// POST /api/orders
// Tạo đơn hàng mới từ giỏ hàng hiện tại
export const createOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      nguoi_nhan, 
      so_dien_thoai, 
      so_nha_ten_duong, 
      phuong_xa, 
      quan_huyen, 
      tinh_thanh, 
      phuong_thuc_thanh_toan = 1,
      ma_code
    } = req.body;

    // Validate
    if (!nguoi_nhan || !so_dien_thoai || !so_nha_ten_duong) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin giao hàng' });
    }

    // 1. Lấy giỏ hàng của user
    const carts = await query('SELECT * FROM GioHang WHERE nguoi_dung_id = ?', [userId]);
    if (carts.length === 0) {
      return res.status(400).json({ message: 'Giỏ hàng trống' });
    }
    const cart = carts[0];
    
    // Kiểm tra xem giỏ có sản phẩm không
    const cartItems = await query('SELECT * FROM ChiTietGioHang WHERE gio_hang_id = ?', [cart.id]);
    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'Giỏ hàng trống' });
    }

    let tong_tien_cuoi = cart.tong_tien;
    if (ma_code) {
      const promos = await query('SELECT * FROM KhuyenMai WHERE ma_code = ?', [ma_code.toUpperCase()]);
      if (promos.length > 0) {
        const promo = promos[0];
        if (!promo.ngay_het_han || new Date(promo.ngay_het_han) >= new Date()) {
          if (promo.ap_dung_cho_danh_muc) {
            const cartItemsDetails = await query(`
              SELECT c.so_luong, s.danh_muc, s.gia_ban 
              FROM ChiTietGioHang c
              JOIN SanPham s ON c.san_pham_id = s.id
              WHERE c.gio_hang_id = ?
            `, [cart.id]);
            const validItems = cartItemsDetails.filter(item => item.danh_muc === promo.ap_dung_cho_danh_muc);
            if (validItems.length > 0) {
              const subtotalCategory = validItems.reduce((sum, item) => sum + (item.gia_ban * item.so_luong), 0);
              tong_tien_cuoi = tong_tien_cuoi - (subtotalCategory * promo.giam_gia / 100);
            }
          } else {
            tong_tien_cuoi = tong_tien_cuoi - (tong_tien_cuoi * promo.giam_gia / 100);
          }
        }
      }
    }

    // 3. Tạo UUID cho Địa chỉ và Đơn hàng
    const diaChiId = crypto.randomUUID();
    const donHangId = crypto.randomUUID();

    // Bắt đầu Transaction
    await execute('BEGIN EXCLUSIVE TRANSACTION');
    try {
      // 4. Lưu địa chỉ
      await execute(`
        INSERT INTO DiaChi (id, nguoi_dung_id, nguoi_nhan, so_dien_thoai, so_nha_ten_duong, phuong_xa, quan_huyen, tinh_thanh)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [diaChiId, userId, nguoi_nhan, so_dien_thoai, so_nha_ten_duong, phuong_xa, quan_huyen, tinh_thanh]);

      // 5. Lưu đơn hàng
      await execute(`
        INSERT INTO DonHang (id, nguoi_dung_id, dia_chi_id, tong_tien, phuong_thuc_thanh_toan, trang_thai)
        VALUES (?, ?, ?, ?, ?, 1)
      `, [donHangId, userId, diaChiId, tong_tien_cuoi, phuong_thuc_thanh_toan]);

      // 5. Lưu chi tiết đơn hàng (Lấy giá hiện tại từ bảng SanPham)
      await execute(`
        INSERT INTO ChiTietDonHang (don_hang_id, san_pham_id, so_luong, gia_luc_mua, gia_nhap_luc_mua)
        SELECT ?, c.san_pham_id, c.so_luong, s.gia, COALESCE(s.gia_nhap, 0)
        FROM ChiTietGioHang c
        JOIN SanPham s ON c.san_pham_id = s.id
        WHERE c.gio_hang_id = ?
      `, [donHangId, cart.id]);

      // 5.5. Trừ tồn kho
      for (const item of cartItems) {
        // Kiểm tra xem kho còn đủ không (có thể kiểm tra kỹ hơn nhưng để đơn giản ta update và throw nếu lỗi)
        // Lấy số tồn kho hiện tại
        const sp = await query('SELECT ton_kho FROM SanPham WHERE id = ?', [item.san_pham_id]);
        if (sp.length === 0 || sp[0].ton_kho < item.so_luong) {
          throw new Error(`Sản phẩm ${item.san_pham_id} không đủ số lượng tồn kho`);
        }
        await execute('UPDATE SanPham SET ton_kho = ton_kho - ? WHERE id = ?', [item.so_luong, item.san_pham_id]);
      }


      // 6. Xóa giỏ hàng
      await execute('DELETE FROM ChiTietGioHang WHERE gio_hang_id = ?', [cart.id]);
      await execute('UPDATE GioHang SET tong_tien = 0 WHERE id = ?', [cart.id]);

      await execute('COMMIT');
      
      res.status(201).json({ message: 'Đặt hàng thành công', orderId: donHangId });
    } catch (txErr) {
      await execute('ROLLBACK');
      throw txErr;
    }
  } catch (error) {
    console.error('Lỗi tạo đơn hàng:', error);
    if (error.message.includes('không đủ số lượng')) {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Lỗi server khi đặt hàng' });
  }
};

// GET /api/orders/my-orders
// Lấy danh sách đơn hàng của user đang đăng nhập
export const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Lấy thông tin đơn hàng + địa chỉ
    const orders = await query(`
      SELECT 
        d.id, d.tong_tien, d.phuong_thuc_thanh_toan, d.trang_thai, d.thoi_gian_tao,
        dc.nguoi_nhan, dc.so_dien_thoai, dc.so_nha_ten_duong
      FROM DonHang d
      JOIN DiaChi dc ON d.dia_chi_id = dc.id
      WHERE d.nguoi_dung_id = ?
      ORDER BY d.thoi_gian_tao DESC
    `, [userId]);

    // Lấy chi tiết sản phẩm cho từng đơn
    // Để tối ưu (N+1 query problem), có thể query toàn bộ chi tiết của các đơn này rồi map lại, 
    // nhưng để dễ hiểu và quy mô nhỏ, ta query trong vòng lặp (hoặc dùng IN)
    if (orders.length > 0) {
      const orderIds = orders.map(o => o.id);
      // SQLite limit variables in IN clause, but for small personal lists it's fine
      const placeholders = orderIds.map(() => '?').join(',');
      const allItems = await query(`
        SELECT c.don_hang_id, c.san_pham_id, c.so_luong, c.gia_luc_mua, s.ten, s.hinh_anh_url
        FROM ChiTietDonHang c
        JOIN SanPham s ON c.san_pham_id = s.id
        WHERE c.don_hang_id IN (${placeholders})
      `, orderIds);

      // Gộp items vào orders
      orders.forEach(order => {
        order.items = allItems.filter(item => item.don_hang_id === order.id);
      });
    }

    res.json(orders);
  } catch (error) {
    console.error('Lỗi lấy đơn hàng:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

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
    console.error('Lỗi cập nhật trạng thái:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// POST /api/orders/apply-promo
export const applyPromo = async (req, res) => {
  try {
    const { ma_code } = req.body;
    if (!ma_code) {
      return res.status(400).json({ message: 'Vui lòng nhập mã khuyến mãi' });
    }

    const promos = await query('SELECT * FROM KhuyenMai WHERE ma_code = ?', [ma_code.toUpperCase()]);
    if (promos.length === 0) {
      return res.status(404).json({ message: 'Mã khuyến mãi không tồn tại' });
    }

    const promo = promos[0];
    const today = new Date();
    today.setHours(0,0,0,0);

    if (promo.ngay_bat_dau && new Date(promo.ngay_bat_dau) > today) {
      return res.status(400).json({ message: 'Mã khuyến mãi chưa đến ngày áp dụng' });
    }

    if (promo.ngay_het_han && new Date(promo.ngay_het_han) < today) {
      return res.status(400).json({ message: 'Mã khuyến mãi đã hết hạn' });
    }

    const userId = req.user.id;
    const carts = await query('SELECT id, tong_tien FROM GioHang WHERE nguoi_dung_id = ?', [userId]);
    if (carts.length === 0) return res.status(400).json({ message: 'Giỏ hàng trống' });
    
    const cartId = carts[0].id;
    const cartItems = await query(`
      SELECT c.*, s.danh_muc, s.gia_ban 
      FROM ChiTietGioHang c
      JOIN SanPham s ON c.san_pham_id = s.id
      WHERE c.gio_hang_id = ?
    `, [cartId]);

    if (cartItems.length === 0) return res.status(400).json({ message: 'Giỏ hàng trống' });

    if (promo.dieu_kien_don_hang > 0 && carts[0].tong_tien < promo.dieu_kien_don_hang) {
      return res.status(400).json({ message: `Đơn hàng phải từ ${promo.dieu_kien_don_hang.toLocaleString('vi-VN')}đ để áp dụng mã này` });
    }

    let tong_tien_duoc_giam = 0;
    
    if (promo.ap_dung_cho_danh_muc) {
      const validItems = cartItems.filter(item => item.danh_muc === promo.ap_dung_cho_danh_muc);
      if (validItems.length === 0) {
        return res.status(400).json({ message: `Mã này chỉ áp dụng cho danh mục: ${promo.ap_dung_cho_danh_muc}` });
      }
      
      const subtotalCategory = validItems.reduce((sum, item) => sum + (item.gia_ban * item.so_luong), 0);
      tong_tien_duoc_giam = subtotalCategory * (promo.giam_gia / 100);
    } else {
      tong_tien_duoc_giam = carts[0].tong_tien * (promo.giam_gia / 100);
    }

    if (promo.giam_toi_da > 0 && tong_tien_duoc_giam > promo.giam_toi_da) {
      tong_tien_duoc_giam = promo.giam_toi_da;
    }

    res.json({ 
      giam_gia: promo.giam_gia,
      giam_gia_tien: tong_tien_duoc_giam,
      ap_dung_cho_danh_muc: promo.ap_dung_cho_danh_muc,
      message: 'Áp dụng mã thành công' 
    });
  } catch (error) {
    console.error('Lỗi kiểm tra mã khuyến mãi:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// GET /api/orders/stats (Admin Only)
export const getOrderStats = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    // Tổng doanh thu (Chỉ tính đơn hàng đã hoàn tất - trạng thái 3, nhưng tạm thời tính tổng hoặc tuỳ logic. Ở đây ta tính tổng tiền tất cả trừ đơn hủy (4))
    const revenueRes = await query('SELECT SUM(tong_tien) as totalRevenue FROM DonHang WHERE trang_thai != 4');
    const totalRevenue = revenueRes[0].totalRevenue || 0;

    // Tổng số đơn
    const ordersRes = await query('SELECT COUNT(id) as totalOrders FROM DonHang');
    const totalOrders = ordersRes[0].totalOrders || 0;

    // Số đơn đang chờ xác nhận (trạng thái 1)
    const pendingRes = await query('SELECT COUNT(id) as pendingOrders FROM DonHang WHERE trang_thai = 1');
    const pendingOrders = pendingRes[0].pendingOrders || 0;

    // 5 đơn hàng mới nhất
    const recentOrders = await query(`
      SELECT 
        d.id, d.tong_tien, d.trang_thai, d.thoi_gian_tao,
        dc.nguoi_nhan
      FROM DonHang d
      JOIN DiaChi dc ON d.dia_chi_id = dc.id
      ORDER BY d.thoi_gian_tao DESC
      LIMIT 5
    `);

    res.json({
      totalRevenue,
      totalOrders,
      pendingOrders,
      recentOrders
    });
  } catch (error) {
    console.error('Lỗi lấy thống kê:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// GET /api/orders/:id (Admin Only)
export const getOrderById = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const { id } = req.params;

    const orders = await query(`
      SELECT 
        d.id, d.tong_tien, d.phuong_thuc_thanh_toan, d.trang_thai, d.thoi_gian_tao,
        dc.nguoi_nhan, dc.so_dien_thoai, dc.so_nha_ten_duong, dc.phuong_xa, dc.quan_huyen, dc.tinh_thanh
      FROM DonHang d
      JOIN DiaChi dc ON d.dia_chi_id = dc.id
      WHERE d.id = ?
    `, [id]);

    if (orders.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    }

    const order = orders[0];

    const items = await query(`
      SELECT c.san_pham_id, c.so_luong, c.gia_luc_mua, s.ten, s.hinh_anh_url
      FROM ChiTietDonHang c
      JOIN SanPham s ON c.san_pham_id = s.id
      WHERE c.don_hang_id = ?
    `, [id]);

    order.items = items;

    res.json(order);
  } catch (error) {
    console.error('Lỗi lấy chi tiết đơn hàng:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// GET /api/orders/my-addresses/list
// Lấy danh sách địa chỉ đã từng đặt hàng của User
export const getMyAddresses = async (req, res) => {
  try {
    const userId = req.user.id;
    // Lấy danh sách địa chỉ độc nhất mà user này đã từng gửi tới (có thể group theo tên + số điện thoại + đường)
    const addresses = await query(`
      SELECT id, nguoi_nhan, so_dien_thoai, so_nha_ten_duong, phuong_xa, quan_huyen, tinh_thanh
      FROM DiaChi
      WHERE nguoi_dung_id = ?
      GROUP BY so_nha_ten_duong, so_dien_thoai
      ORDER BY id DESC
      LIMIT 5
    `, [userId]);

    res.json(addresses);
  } catch (error) {
    console.error('Lỗi lấy sổ địa chỉ:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
