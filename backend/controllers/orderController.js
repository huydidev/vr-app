import crypto from 'crypto';
import { query, execute } from '../config/db.js';
import { sendSystemMessage } from './chatController.js';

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
      ma_code,
      selected_items = [] // mảng các id của ChiTietGioHang
    } = req.body;

    // Validate
    if (!nguoi_nhan || !so_dien_thoai || !so_nha_ten_duong) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin giao hàng' });
    }
    if (!Array.isArray(selected_items) || selected_items.length === 0) {
      return res.status(400).json({ message: 'Vui lòng chọn ít nhất 1 sản phẩm để thanh toán' });
    }

    // 1. Lấy giỏ hàng của user
    const carts = await query('SELECT * FROM GioHang WHERE nguoi_dung_id = ?', [userId]);
    if (carts.length === 0) {
      return res.status(400).json({ message: 'Giỏ hàng trống' });
    }
    const cart = carts[0];
    
    // Kiểm tra xem giỏ có sản phẩm được chọn không
    const placeholders = selected_items.map(() => '?').join(',');
    const cartItems = await query(`
      SELECT c.*, s.gia as base_gia_ban, s.gia_nhap as base_gia_nhap, s.ton_kho as base_ton_kho, s.ds_phan_loai, s.danh_muc, s.bao_hanh 
      FROM ChiTietGioHang c
      JOIN SanPham s ON c.san_pham_id = s.id
      WHERE c.gio_hang_id = ? AND c.id IN (${placeholders})
    `, [cart.id, ...selected_items]);

    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'Không tìm thấy sản phẩm hợp lệ để thanh toán' });
    }

    // Tính toán lại gia_ban chính xác cho từng item dựa vào phan_loai
    for (let item of cartItems) {
      item.gia_ban = item.base_gia_ban;
      item.gia_nhap = item.base_gia_nhap || 0;
      if (item.phan_loai && item.ds_phan_loai) {
        try {
          const dsPhanLoai = JSON.parse(item.ds_phan_loai);
          const option = dsPhanLoai.find(pl => {
            const label = [
              ...(Array.isArray(pl.kich_thuoc) ? pl.kich_thuoc.map(k => `Size: ${k.ten || k}`) : []),
              ...(Array.isArray(pl.mau_sac) ? pl.mau_sac.map(m => `Màu: ${m.ten || m}`) : []),
              ...(Array.isArray(pl.chat_lieu) ? pl.chat_lieu.map(c => `Chất liệu: ${c.ten || c}`) : [])
            ].join(' - ');
            return label === item.phan_loai;
          });
          if (option) {
            item.gia_ban = option.gia !== undefined ? option.gia : item.base_gia_ban;
            item.gia_nhap = option.gia_nhap !== undefined ? option.gia_nhap : (item.base_gia_nhap || 0);
          }
        } catch (e) {
          // fallback to base
        }
      }
    }

    let subtotal = cartItems.reduce((sum, item) => sum + (item.gia_ban * item.so_luong), 0);
    let tong_tien_cuoi = subtotal;
    
    if (ma_code) {
      const promos = await query('SELECT * FROM KhuyenMai WHERE ma_code = ?', [ma_code.toUpperCase()]);
      if (promos.length > 0) {
        const promo = promos[0];
        const today = new Date();
        today.setHours(0,0,0,0);
        
        if ((!promo.ngay_bat_dau || new Date(promo.ngay_bat_dau) <= today) && (!promo.ngay_het_han || new Date(promo.ngay_het_han) >= today)) {
          // Kiểm tra xem người dùng đã dùng mã này chưa (1 lần / 1 user)
          const usedCheck = await query('SELECT count(*) as count FROM DonHang WHERE nguoi_dung_id = ? AND ma_khuyen_mai = ? AND trang_thai != 4', [userId, promo.ma_code]);
          if (usedCheck[0].count > 0) {
            return res.status(400).json({ message: 'Bạn đã sử dụng mã khuyến mãi này rồi' });
          }

          if (promo.so_luong === 0 || promo.so_luong > 0) { // If so_luong > 0, check if we have enough. If so_luong === 0, unlimited.
            if (promo.so_luong !== 0 && promo.so_luong < 1) {
              return res.status(400).json({ message: 'Mã khuyến mãi đã hết lượt sử dụng' });
            }
            if (promo.dieu_kien_don_hang === 0 || subtotal >= promo.dieu_kien_don_hang) {
              const validItems = cartItems.filter(item => 
                (!promo.ap_dung_cho_danh_muc || item.danh_muc === promo.ap_dung_cho_danh_muc) &&
                (!promo.dieu_kien_san_pham || item.gia_ban >= promo.dieu_kien_san_pham)
              );
              
              if (validItems.length > 0) {
                const subtotalCategory = validItems.reduce((sum, item) => sum + (item.gia_ban * item.so_luong), 0);
                let discountAmount = subtotalCategory * (promo.giam_gia / 100);
                
                if (promo.giam_toi_da > 0 && discountAmount > promo.giam_toi_da) {
                  discountAmount = promo.giam_toi_da;
                }
                tong_tien_cuoi -= discountAmount;
              }
            }
          }
        }
      }
    }

    // Miễn phí vận chuyển (0k)
    const PHI_VAN_CHUYEN = 0;
    tong_tien_cuoi += PHI_VAN_CHUYEN;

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
      const finalPromoCode = ma_code ? ma_code.toUpperCase() : null;
      await execute(`
        INSERT INTO DonHang (id, nguoi_dung_id, dia_chi_id, tong_tien, phuong_thuc_thanh_toan, trang_thai, ma_khuyen_mai)
        VALUES (?, ?, ?, ?, ?, 1, ?)
      `, [donHangId, userId, diaChiId, tong_tien_cuoi, phuong_thuc_thanh_toan, finalPromoCode]);

      // 5. Lưu chi tiết đơn hàng & Trừ tồn kho & FIFO Lợi nhuận
      for (const item of cartItems) {
        let requiredQty = item.so_luong;
        let defaultGiaNhap = item.gia_nhap;
        
        let dsPhanLoai = [];
        try {
          dsPhanLoai = item.ds_phan_loai ? JSON.parse(item.ds_phan_loai) : [];
        } catch (e) {}

        let matchedVariantLabel = '';
        
        // Trừ tồn kho trong bảng SanPham
        if (item.phan_loai) {
          const selectedOptions = item.phan_loai.split(' - ').map(opt => opt.replace(/^(Size|Màu|Chất liệu):\s*/i, '').trim());
          
          const optionIndex = dsPhanLoai.findIndex(pl => {
            const variantOptions = [
              ...(Array.isArray(pl.kich_thuoc) ? pl.kich_thuoc.map(k => k.ten || k) : []),
              ...(Array.isArray(pl.mau_sac) ? pl.mau_sac.map(m => m.ten || m) : []),
              ...(Array.isArray(pl.chat_lieu) ? pl.chat_lieu.map(c => c.ten || c) : [])
            ];
            return selectedOptions.every(opt => variantOptions.includes(opt));
          });
          
          if (optionIndex !== -1) {
            if ((dsPhanLoai[optionIndex].ton_kho || 0) < requiredQty) {
               throw new Error(`Cấu hình ${item.phan_loai} không đủ tồn kho`);
            }
            dsPhanLoai[optionIndex].ton_kho = parseInt(dsPhanLoai[optionIndex].ton_kho, 10) - requiredQty;
            
            matchedVariantLabel = [
              ...(Array.isArray(dsPhanLoai[optionIndex].kich_thuoc) ? dsPhanLoai[optionIndex].kich_thuoc.map(k => k.ten || k) : []),
              ...(Array.isArray(dsPhanLoai[optionIndex].mau_sac) ? dsPhanLoai[optionIndex].mau_sac.map(m => m.ten || m) : []),
              ...(Array.isArray(dsPhanLoai[optionIndex].chat_lieu) ? dsPhanLoai[optionIndex].chat_lieu.map(c => c.ten || c) : [])
            ].join(' - ');
          } else {
             throw new Error(`Không tìm thấy cấu hình ${item.phan_loai}`);
          }
        }
        
        if (item.base_ton_kho < requiredQty) {
           throw new Error(`Sản phẩm không đủ số lượng tồn kho tổng`);
        }
        
        await execute('UPDATE SanPham SET ton_kho = ton_kho - ?, ds_phan_loai = ? WHERE id = ?', [requiredQty, JSON.stringify(dsPhanLoai), item.san_pham_id]);

        // Tính toán cost bằng FIFO
        const batches = await query('SELECT * FROM LichSuNhapHang WHERE san_pham_id = ? AND (phan_loai_ten = ? OR phan_loai_ten = "" OR phan_loai_ten IS NULL) AND so_luong_con_lai > 0 ORDER BY thoi_gian ASC', [item.san_pham_id, matchedVariantLabel]);
        
        let remainingQtyToDeduct = requiredQty;
        let totalCost = 0;
        
        for (let b of batches) {
           if (remainingQtyToDeduct <= 0) break;
           
           if (b.so_luong_con_lai <= remainingQtyToDeduct) {
               totalCost += b.so_luong_con_lai * b.gia_nhap;
               remainingQtyToDeduct -= b.so_luong_con_lai;
               await execute('UPDATE LichSuNhapHang SET so_luong_con_lai = 0 WHERE id = ?', [b.id]);
           } else {
               totalCost += remainingQtyToDeduct * b.gia_nhap;
               await execute('UPDATE LichSuNhapHang SET so_luong_con_lai = so_luong_con_lai - ? WHERE id = ?', [remainingQtyToDeduct, b.id]);
               remainingQtyToDeduct = 0;
           }
        }
        
        // Nếu không đủ lô hàng (hàng cũ), dùng defaultGiaNhap
        if (remainingQtyToDeduct > 0) {
            totalCost += remainingQtyToDeduct * defaultGiaNhap;
        }
        
        const avgGiaNhap = Math.round(totalCost / requiredQty);
        
        await execute(`
          INSERT INTO ChiTietDonHang (don_hang_id, san_pham_id, phan_loai, so_luong, gia_luc_mua, gia_nhap_luc_mua)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [donHangId, item.san_pham_id, item.phan_loai || '', requiredQty, item.gia_ban, avgGiaNhap]);
        
        // 5.5. Sinh mã bảo hành cá thể nếu sản phẩm có bảo hành
        if (item.bao_hanh > 0) {
          // Lấy N mã chưa bán từ sanphamcuthe
          const availableSerials = await query(`
            SELECT ma FROM sanphamcuthe 
            WHERE san_pham_id = ? 
            AND ma NOT IN (SELECT id FROM BaoHanh)
            LIMIT ?
          `, [item.san_pham_id, requiredQty]);
          
          if (availableSerials.length < requiredQty) {
            // Tự động sinh thêm mã cá thể nếu quản trị viên chỉnh sửa tồn kho trực tiếp
            const missingQty = requiredQty - availableSerials.length;
            const timestamp = new Date().getTime();
            for (let i = 0; i < missingQty; i++) {
              const maCaThe = `${item.san_pham_id}-AUTO-${timestamp}-${(i + 1).toString().padStart(3, '0')}`;
              await execute(
                'INSERT INTO sanphamcuthe (ma, san_pham_id) VALUES (?, ?)',
                [maCaThe, item.san_pham_id]
              );
              availableSerials.push({ ma: maCaThe });
            }
          }

          for (let i = 0; i < requiredQty; i++) {
            const maBaoHanh = availableSerials[i].ma;
            await execute(`
              INSERT INTO BaoHanh (id, don_hang_id, san_pham_id, phan_loai, thoi_han_thang)
              VALUES (?, ?, ?, ?, ?)
            `, [maBaoHanh, donHangId, item.san_pham_id, item.phan_loai || '', item.bao_hanh]);
          }
        }
      }
      
      // 5.6 Trừ số lượng mã khuyến mãi (nếu có)
      if (ma_code) {
        await execute('UPDATE KhuyenMai SET so_luong = so_luong - 1 WHERE ma_code = ? AND so_luong > 0', [ma_code.toUpperCase()]);
      }

      // 6. Xóa các mặt hàng đã chọn khỏi giỏ hàng
      await execute(`DELETE FROM ChiTietGioHang WHERE gio_hang_id = ? AND id IN (${placeholders})`, [cart.id, ...selected_items]);
      
      // Tính lại tổng tiền giỏ hàng
      const remainingItems = await query(`
        SELECT c.so_luong, s.gia 
        FROM ChiTietGioHang c
        JOIN SanPham s ON c.san_pham_id = s.id
        WHERE c.gio_hang_id = ?
      `, [cart.id]);
      
      const newCartTotal = remainingItems.reduce((sum, item) => sum + (item.gia * item.so_luong), 0);
      await execute('UPDATE GioHang SET tong_tien = ? WHERE id = ?', [newCartTotal, cart.id]);

      await execute('COMMIT');

      // Ghi nhận vào chat
      await sendSystemMessage(
        userId,
        'SYSTEM',
        'ORDER',
        `Đơn hàng mới #${donHangId.split('-')[0].toUpperCase()} - Tổng tiền: ${tong_tien_cuoi.toLocaleString('vi-VN')} đ`,
        { don_hang_id: donHangId, tong_tien: tong_tien_cuoi, trang_thai: 1 }
      );
      
      res.status(201).json({ message: 'Đặt hàng thành công', orderId: donHangId });
    } catch (txErr) {
      await execute('ROLLBACK');
      throw txErr;
    }
  } catch (error) {
    console.error('Lỗi tạo đơn hàng:', error);
    if (error.message.includes('không đủ') || error.message.includes('tồn kho') || error.message.includes('Cấu hình')) {
      return res.status(400).json({ 
        message: 'Sản phẩm hiện không đủ số lượng trong kho. Bạn vui lòng liên hệ với bộ phận hỗ trợ (trong mục Tin Nhắn Hỗ Trợ) để được hỗ trợ xử lý và đặt hàng nhé!' 
      });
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
        CASE 
          WHEN d.trang_thai = 4 THEN 0
          WHEN d.trang_thai = 3 THEN 1
          WHEN d.phuong_thuc_thanh_toan IN (2, 3) THEN 1
          ELSE 0
        END as trang_thai_thanh_toan,
        dc.nguoi_nhan, dc.so_dien_thoai, dc.so_nha_ten_duong, dc.phuong_xa, dc.quan_huyen, dc.tinh_thanh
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
        SELECT c.don_hang_id, c.san_pham_id, c.so_luong, c.gia_luc_mua, c.phan_loai, s.ten, s.hinh_anh_url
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
        CASE 
          WHEN d.trang_thai = 4 THEN 0
          WHEN d.trang_thai = 3 THEN 1
          WHEN d.phuong_thuc_thanh_toan IN (2, 3) THEN 1
          ELSE 0
        END as trang_thai_thanh_toan,
        dc.nguoi_nhan, dc.so_dien_thoai, dc.so_nha_ten_duong, dc.phuong_xa, dc.quan_huyen, dc.tinh_thanh,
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

// GET /api/orders/user/:userId (Admin Only)
export const getOrdersByUser = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const { userId } = req.params;
    const orders = await query(`
      SELECT 
        dh.*, 
        CASE 
          WHEN dh.trang_thai = 4 THEN 0
          WHEN dh.trang_thai = 3 THEN 1
          WHEN dh.phuong_thuc_thanh_toan IN (2, 3) THEN 1
          ELSE 0
        END as trang_thai_thanh_toan,
        dc.nguoi_nhan, dc.so_dien_thoai, dc.so_nha_ten_duong, dc.phuong_xa, dc.quan_huyen, dc.tinh_thanh
      FROM DonHang dh
      JOIN DiaChi dc ON dh.dia_chi_id = dc.id
      WHERE dh.nguoi_dung_id = ?
      ORDER BY dh.thoi_gian_tao DESC
    `, [userId]);

    res.json(orders);
  } catch (error) {
    console.error('Lỗi lấy danh sách đơn hàng:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const getMyWarranties = async (req, res) => {
  try {
    const userId = req.user.id;
    const warranties = await query(`
      SELECT 
        b.id as ma_bao_hanh, b.don_hang_id, b.san_pham_id, b.phan_loai, 
        b.ngay_mua, b.ngay_kich_hoat, b.thoi_han_thang,
        s.ten as san_pham_ten, s.hinh_anh_url,
        d.trang_thai as trang_thai_don_hang
      FROM BaoHanh b
      JOIN SanPham s ON b.san_pham_id = s.id
      JOIN DonHang d ON b.don_hang_id = d.id
      WHERE d.nguoi_dung_id = ? AND d.trang_thai != 4
      ORDER BY b.ngay_mua DESC
    `, [userId]);

    res.json(warranties);
  } catch (error) {
    console.error('Lỗi lấy danh sách bảo hành:', error);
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

    const orders = await query('SELECT * FROM DonHang WHERE id = ?', [id]);
    if (orders.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    }

    const currentStatus = Number(orders[0].trang_thai);
    
    // Nếu chuyển từ trạng thái khác sang Đã hủy (4) -> HỒI PHỤC KHO
    if (trang_thai === 4 && currentStatus !== 4) {
      await execute('BEGIN EXCLUSIVE TRANSACTION');
      try {
        const orderItems = await query('SELECT * FROM ChiTietDonHang WHERE don_hang_id = ?', [id]);
        for (const item of orderItems) {
          const qty = Number(item.so_luong) || 0;
          if (qty <= 0) continue;

          // 1. Phục hồi tồn kho trong SanPham và ds_phan_loai
          const spList = await query('SELECT * FROM SanPham WHERE id = ?', [item.san_pham_id]);
          if (spList.length > 0) {
            let sp = spList[0];
            let dsPhanLoai = [];
            try {
              dsPhanLoai = sp.ds_phan_loai ? (typeof sp.ds_phan_loai === 'string' ? JSON.parse(sp.ds_phan_loai) : sp.ds_phan_loai) : [];
            } catch (e) {
              dsPhanLoai = [];
            }

            if (Array.isArray(dsPhanLoai) && dsPhanLoai.length > 0 && item.phan_loai) {
              const optIndex = dsPhanLoai.findIndex(pl => {
                const label = [
                  ...(Array.isArray(pl.kich_thuoc) ? pl.kich_thuoc.map(k => k.ten || k) : []),
                  ...(Array.isArray(pl.mau_sac) ? pl.mau_sac.map(m => m.ten || m) : []),
                  ...(Array.isArray(pl.chat_lieu) ? pl.chat_lieu.map(c => c.ten || c) : [])
                ].join(' - ');
                const labelSizeColorMat = [
                  ...(Array.isArray(pl.kich_thuoc) ? pl.kich_thuoc.map(k => `Size: ${k.ten || k}`) : []),
                  ...(Array.isArray(pl.mau_sac) ? pl.mau_sac.map(m => `Màu: ${m.ten || m}`) : []),
                  ...(Array.isArray(pl.chat_lieu) ? pl.chat_lieu.map(c => `Chất liệu: ${c.ten || c}`) : [])
                ].join(' - ');
                const clean = (s) => (s || '').toString().replace(/\s+/g, ' ').trim().toLowerCase();
                const target = clean(item.phan_loai);
                const c1 = clean(label);
                const c2 = clean(labelSizeColorMat);
                const c3 = clean(pl.ten);
                return c1 === target || c2 === target || c3 === target || target.includes(c1) || c1.includes(target);
              });

              if (optIndex !== -1) {
                dsPhanLoai[optIndex].ton_kho = (Number(dsPhanLoai[optIndex].ton_kho) || 0) + qty;
              }
            }

            await execute(
              'UPDATE SanPham SET ton_kho = ton_kho + ?, ds_phan_loai = ? WHERE id = ?',
              [qty, JSON.stringify(dsPhanLoai), item.san_pham_id]
            );
          }

          // 2. Phục hồi FIFO trong LichSuNhapHang (cộng trả vào lô hàng mới nhất)
          const batches = await query(
            'SELECT * FROM LichSuNhapHang WHERE san_pham_id = ? AND (phan_loai_ten = ? OR phan_loai_ten = "" OR phan_loai_ten IS NULL) ORDER BY thoi_gian DESC',
            [item.san_pham_id, item.phan_loai || '']
          );
          if (batches.length > 0) {
            let remainToRestore = qty;
            for (let b of batches) {
              if (remainToRestore <= 0) break;
              const maxRestore = (Number(b.so_luong) || 0) - (Number(b.so_luong_con_lai) || 0);
              if (maxRestore > 0) {
                const addQty = Math.min(remainToRestore, maxRestore);
                await execute(
                  'UPDATE LichSuNhapHang SET so_luong_con_lai = so_luong_con_lai + ? WHERE id = ?',
                  [addQty, b.id]
                );
                remainToRestore -= addQty;
              }
            }
            if (remainToRestore > 0) {
              await execute(
                'UPDATE LichSuNhapHang SET so_luong_con_lai = so_luong_con_lai + ? WHERE id = ?',
                [remainToRestore, batches[0].id]
              );
            }
          }
        }

        await execute('UPDATE DonHang SET trang_thai = ? WHERE id = ?', [trang_thai, id]);
        await execute('COMMIT');
      } catch (txErr) {
        await execute('ROLLBACK');
        throw txErr;
      }
    } else {
      await execute('UPDATE DonHang SET trang_thai = ? WHERE id = ?', [trang_thai, id]);
    }
    
    // Kích hoạt bảo hành nếu trạng thái là Hoàn tất (3)
    if (trang_thai === 3) {
      await execute('UPDATE BaoHanh SET ngay_kich_hoat = CURRENT_TIMESTAMP WHERE don_hang_id = ? AND ngay_kich_hoat IS NULL', [id]);
    }
    
    const statusText = Number(trang_thai) === 4 ? 'Đã hủy' : Number(trang_thai) === 3 ? 'Hoàn tất' : Number(trang_thai) === 2 ? 'Đang giao' : 'Chờ xác nhận';
    await sendSystemMessage(
      orders[0].nguoi_dung_id,
      'ADMIN',
      'ORDER',
      `Admin cập nhật đơn hàng #${id.split('-')[0].toUpperCase()} - Trạng thái: ${statusText}`,
      { don_hang_id: id, trang_thai: Number(trang_thai), tong_tien: orders[0].tong_tien }
    );
    
    res.json({ message: 'Cập nhật trạng thái thành công' });
  } catch (error) {
    console.error('Lỗi cập nhật trạng thái:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// POST /api/orders/mock-payment (Test Only)
export const mockPayment = async (req, res) => {
  try {
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ message: 'Thiếu orderId' });
    
    // Cập nhật trạng thái đơn hàng thành 2 (Đã thanh toán)
    await execute('UPDATE DonHang SET trang_thai = 2 WHERE id = ?', [orderId]);
    res.json({ message: 'Thanh toán thành công (Mock)' });
  } catch (error) {
    console.error('Lỗi mock payment:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// POST /api/orders/apply-promo
export const applyPromo = async (req, res) => {
  try {
    const { ma_code, selected_items } = req.body;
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
    
    if (promo.so_luong !== 0 && promo.so_luong < 1) {
      return res.status(400).json({ message: 'Mã khuyến mãi đã hết lượt sử dụng' });
    }

    const userId = req.user.id;

    // Kiểm tra xem user đã dùng chưa
    const usedCheck = await query('SELECT count(*) as count FROM DonHang WHERE nguoi_dung_id = ? AND ma_khuyen_mai = ? AND trang_thai != 4', [userId, promo.ma_code]);
    if (usedCheck[0].count > 0) {
      return res.status(400).json({ message: 'Bạn đã sử dụng mã khuyến mãi này rồi' });
    }

    const carts = await query('SELECT id FROM GioHang WHERE nguoi_dung_id = ?', [userId]);
    if (carts.length === 0) return res.status(400).json({ message: 'Giỏ hàng trống' });
    
    const cartId = carts[0].id;
    
    let cartItems = [];
    if (selected_items && Array.isArray(selected_items) && selected_items.length > 0) {
      // Lấy chi tiết các SP được chọn dựa theo cart_item_id (c.id)
      const placeholders = selected_items.map(() => '?').join(',');
      cartItems = await query(`
        SELECT c.id as cart_item_id, c.san_pham_id, c.so_luong, s.gia, s.ton_kho, s.danh_muc
        FROM ChiTietGioHang c
        JOIN SanPham s ON c.san_pham_id = s.id
        WHERE c.gio_hang_id = ? AND c.id IN (${placeholders})
      `, [cartId, ...selected_items]);
    } else {
      cartItems = await query(`
        SELECT c.*, s.danh_muc, s.gia as gia_ban 
        FROM ChiTietGioHang c
        JOIN SanPham s ON c.san_pham_id = s.id
        WHERE c.gio_hang_id = ?
      `, [cartId]);
    }

    if (cartItems.length === 0) return res.status(400).json({ message: 'Không có sản phẩm nào để áp dụng' });
    
    const subtotal = cartItems.reduce((sum, item) => sum + (item.gia_ban * item.so_luong), 0);

    if (promo.dieu_kien_don_hang > 0 && subtotal < promo.dieu_kien_don_hang) {
      return res.status(400).json({ message: `Đơn hàng phải từ ${promo.dieu_kien_don_hang.toLocaleString('vi-VN')}đ để áp dụng mã này` });
    }

    const validItems = cartItems.filter(item => 
      (!promo.ap_dung_cho_danh_muc || item.danh_muc === promo.ap_dung_cho_danh_muc) &&
      (!promo.dieu_kien_san_pham || item.gia_ban >= promo.dieu_kien_san_pham)
    );

    if (validItems.length === 0) {
      if (promo.dieu_kien_san_pham > 0 && !promo.ap_dung_cho_danh_muc) {
        return res.status(400).json({ message: `Các sản phẩm chưa đạt giá tối thiểu ${promo.dieu_kien_san_pham.toLocaleString('vi-VN')}đ của mã` });
      }
      return res.status(400).json({ message: promo.ap_dung_cho_danh_muc ? `Mã này chỉ áp dụng cho danh mục: ${promo.ap_dung_cho_danh_muc}` : 'Không có sản phẩm nào đạt điều kiện' });
    }
    
    const subtotalCategory = validItems.reduce((sum, item) => sum + (item.gia_ban * item.so_luong), 0);
    let tong_tien_duoc_giam = subtotalCategory * (promo.giam_gia / 100);

    if (promo.giam_toi_da > 0 && tong_tien_duoc_giam > promo.giam_toi_da) {
      tong_tien_duoc_giam = promo.giam_toi_da;
    }

    res.json({ 
      giam_gia: promo.giam_gia,
      giam_gia_tien: tong_tien_duoc_giam,
      giam_toi_da: promo.giam_toi_da,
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

    const { filter } = req.query; // 'day', 'week', 'month', 'quarter', 'year', 'all'
    let timeCondition = '';
    const params = [];

    if (filter && filter !== 'all') {
      const now = new Date();
      let startDate = new Date();
      
      if (filter === 'day') {
        startDate.setHours(0, 0, 0, 0);
      } else if (filter === 'week') {
        const day = now.getDay();
        const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Monday
        startDate.setDate(diff);
        startDate.setHours(0, 0, 0, 0);
      } else if (filter === 'month') {
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);
      } else if (filter === 'quarter') {
        const quarter = Math.floor(now.getMonth() / 3);
        startDate.setMonth(quarter * 3);
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);
      } else if (filter === 'year') {
        startDate.setMonth(0);
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);
      }
      
      timeCondition = ' AND d.thoi_gian_tao >= ?';
      params.push(startDate.toISOString());
    }

    // Lấy toàn bộ đơn hàng hợp lệ để tính toán (chỉ lấy đơn hoàn tất)
    const validOrders = await query(`
      SELECT 
        d.id as order_id, d.tong_tien, d.thoi_gian_tao,
        c.san_pham_id, c.so_luong, c.gia_luc_mua, c.gia_nhap_luc_mua,
        s.danh_muc
      FROM DonHang d
      LEFT JOIN ChiTietDonHang c ON d.id = c.don_hang_id
      LEFT JOIN SanPham s ON c.san_pham_id = s.id
      WHERE d.trang_thai = 3 ${timeCondition}
    `, params);

    let totalRevenue = 0;
    let totalCost = 0;
    const orderMap = {};
    const categoryMap = {};

    for (const row of validOrders) {
      if (!orderMap[row.order_id]) {
        const d = new Date(row.thoi_gian_tao);
        const dateKey = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
        orderMap[row.order_id] = {
          dateKey,
          displayDate: d.toLocaleDateString('vi-VN'),
          revenue: row.tong_tien,
          cost: 0
        };
      }
      if (row.san_pham_id) {
        orderMap[row.order_id].cost += (row.gia_nhap_luc_mua || 0) * row.so_luong;
        
        // Group by category
        if (row.danh_muc) {
          if (!categoryMap[row.danh_muc]) categoryMap[row.danh_muc] = { category: row.danh_muc, revenue: 0, profit: 0 };
          const itemRev = row.gia_luc_mua * row.so_luong;
          const itemCost = (row.gia_nhap_luc_mua || 0) * row.so_luong;
          categoryMap[row.danh_muc].revenue += itemRev;
          categoryMap[row.danh_muc].profit += (itemRev - itemCost);
        }
      }
    }

    const timeMap = {};
    for (const order of Object.values(orderMap)) {
      totalRevenue += order.revenue;
      totalCost += order.cost;
      
      if (!timeMap[order.dateKey]) {
        timeMap[order.dateKey] = { dateKey: order.dateKey, date: order.displayDate, revenue: 0, profit: 0 };
      }
      timeMap[order.dateKey].revenue += order.revenue;
      timeMap[order.dateKey].profit += (order.revenue - order.cost);
    }
    
    const chartDataTime = Object.values(timeMap).sort((a, b) => a.dateKey.localeCompare(b.dateKey));
    const chartDataCategory = Object.values(categoryMap).sort((a, b) => b.revenue - a.revenue);
    const totalProfit = totalRevenue - totalCost;

    // Tổng số đơn (tất cả các trạng thái)
    const ordersRes = await query(`SELECT COUNT(id) as totalOrders FROM DonHang d WHERE 1=1 ${timeCondition}`, params);
    const totalOrders = ordersRes[0].totalOrders || 0;

    // Tổng khách hàng (dựa trên user_id của các đơn hàng trong khoảng thời gian, hoặc tổng user hệ thống? "Tổng khách hàng" ở Dashboard cũ đếm bảng NguoiDung, nhưng nên trả về count NguoiDung. Tuy nhiên API cũ không join, để frontend tự gọi \`/api/auth/customers\`)

    // Số đơn đang chờ xác nhận (trạng thái 1)
    const pendingRes = await query(`SELECT COUNT(id) as pendingOrders FROM DonHang d WHERE d.trang_thai = 1 ${timeCondition}`, params);
    const pendingOrders = pendingRes[0].pendingOrders || 0;

    // Lấy 5 đơn hàng mới nhất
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
      totalProfit,
      totalOrders,
      pendingOrders,
      recentOrders,
      chartDataTime,
      chartDataCategory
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
        CASE 
          WHEN d.trang_thai = 4 THEN 0
          WHEN d.trang_thai = 3 THEN 1
          WHEN d.phuong_thuc_thanh_toan IN (2, 3) THEN 1
          ELSE 0
        END as trang_thai_thanh_toan,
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
      SELECT c.san_pham_id, c.so_luong, c.gia_luc_mua, c.phan_loai, s.ten, s.hinh_anh_url
      FROM ChiTietDonHang c
      JOIN SanPham s ON c.san_pham_id = s.id
      WHERE c.don_hang_id = ?
    `, [id]);

    const warranties = await query(`
      SELECT id, san_pham_id, phan_loai 
      FROM BaoHanh 
      WHERE don_hang_id = ?
    `, [id]);

    items.forEach(item => {
      const matchedWarranties = warranties.filter(w => 
        w.san_pham_id === item.san_pham_id && 
        (w.phan_loai || '') === (item.phan_loai || '')
      );
      item.ma_bao_hanh_list = matchedWarranties.map(w => w.id);
    });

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
