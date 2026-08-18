import { query, execute } from '../config/db.js';

// Hàm tạo mã Giỏ hàng ngẫu nhiên (GH000001)
const generateCartId = async () => {
  const carts = await query('SELECT id FROM GioHang ORDER BY id DESC LIMIT 1');
  if (carts.length === 0) return 'GH000001';
  
  const lastId = carts[0].id; // vd: GH000001
  const numberPart = parseInt(lastId.substring(2), 10);
  const nextNumber = numberPart + 1;
  return `GH${nextNumber.toString().padStart(6, '0')}`;
};

// Hàm tiện ích: Lấy hoặc tạo Giỏ Hàng cho user hiện tại
const getOrCreateCart = async (userId) => {
  let carts = await query('SELECT * FROM GioHang WHERE nguoi_dung_id = ?', [userId]);
  
  if (carts.length === 0) {
    // Sử dụng transaction để tránh race condition khi tạo id
    await execute('BEGIN EXCLUSIVE TRANSACTION');
    try {
      // Kiểm tra lại lần nữa bên trong transaction
      let doubleCheck = await query('SELECT * FROM GioHang WHERE nguoi_dung_id = ?', [userId]);
      if (doubleCheck.length > 0) {
        await execute('COMMIT');
        return doubleCheck[0];
      }

      const newCartId = await generateCartId();
      await execute('INSERT INTO GioHang (id, nguoi_dung_id) VALUES (?, ?)', [newCartId, userId]);
      await execute('COMMIT');
      
      carts = await query('SELECT * FROM GioHang WHERE id = ?', [newCartId]);
    } catch (txErr) {
      await execute('ROLLBACK');
      throw txErr;
    }
  }
  return carts[0];
};

const resolveCartItemPrice = (item) => {
  let price = Number(item.gia) || 0;
  let dsPhanLoai = [];
  try {
    dsPhanLoai = item.ds_phan_loai ? (typeof item.ds_phan_loai === 'string' ? JSON.parse(item.ds_phan_loai) : item.ds_phan_loai) : [];
  } catch (e) {
    dsPhanLoai = [];
  }

  if (Array.isArray(dsPhanLoai) && dsPhanLoai.length > 0) {
    if (item.phan_loai) {
      const opt = dsPhanLoai.find(pl => {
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

      if (opt && Number(opt.gia) > 0) {
        price = Number(opt.gia);
      } else {
        const pos = dsPhanLoai.map(x => Number(x.gia) || 0).filter(p => p > 0);
        if (pos.length > 0 && price === 0) price = Math.min(...pos);
      }
    } else {
      const pos = dsPhanLoai.map(x => Number(x.gia) || 0).filter(p => p > 0);
      if (pos.length > 0 && price === 0) price = Math.min(...pos);
    }
  }
  return price;
};

// Cập nhật tổng tiền của Giỏ hàng
const updateCartTotal = async (cartId) => {
  const items = await query(`
    SELECT c.so_luong, c.phan_loai, s.gia, s.ds_phan_loai 
    FROM ChiTietGioHang c
    JOIN SanPham s ON c.san_pham_id = s.id
    WHERE c.gio_hang_id = ?
  `, [cartId]);

  const total = items.reduce((sum, item) => {
    const price = resolveCartItemPrice(item);
    return sum + (item.so_luong * price);
  }, 0);
  await execute('UPDATE GioHang SET tong_tien = ?, thoi_gian_cap_nhat = CURRENT_TIMESTAMP WHERE id = ?', [total, cartId]);
};

// GET /api/cart
export const getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await getOrCreateCart(userId);

    // Lấy chi tiết các sản phẩm trong giỏ
    const items = await query(`
      SELECT c.id as cart_item_id, c.so_luong, c.phan_loai, s.id, s.ten, s.gia, s.hinh_anh_url, s.danh_muc, s.ds_phan_loai,
             (SELECT MAX(gia_ban_cu) FROM LichSuGia WHERE san_pham_id = s.id AND gia_ban_cu > s.gia) as gia_goc
      FROM ChiTietGioHang c
      JOIN SanPham s ON c.san_pham_id = s.id
      WHERE c.gio_hang_id = ?
      ORDER BY c.thoi_gian_them DESC
    `, [cart.id]);

    const enrichedItems = items.map(item => {
      const price = resolveCartItemPrice(item);
      return {
        ...item,
        gia: price
      };
    });

    const totalComputed = enrichedItems.reduce((sum, item) => sum + (item.so_luong * item.gia), 0);

    res.json({
      cartId: cart.id,
      tong_tien: totalComputed,
      items: enrichedItems
    });
  } catch (error) {
    console.error('Lỗi lấy giỏ hàng:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// POST /api/cart/add
export const addToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { san_pham_id, so_luong = 1, phan_loai = null } = req.body;

    if (!san_pham_id) {
      return res.status(400).json({ message: 'Thiếu mã sản phẩm' });
    }

    const cart = await getOrCreateCart(userId);

    // Kiểm tra sản phẩm có cùng phân loại đã có trong giỏ chưa
    let existingItem;
    if (phan_loai) {
      existingItem = await query(
        'SELECT * FROM ChiTietGioHang WHERE gio_hang_id = ? AND san_pham_id = ? AND phan_loai = ?', 
        [cart.id, san_pham_id, phan_loai]
      );
    } else {
      existingItem = await query(
        'SELECT * FROM ChiTietGioHang WHERE gio_hang_id = ? AND san_pham_id = ? AND phan_loai IS NULL', 
        [cart.id, san_pham_id]
      );
    }

    if (existingItem.length > 0) {
      // Đã có -> Cập nhật số lượng (+ so_luong)
      await execute(
        'UPDATE ChiTietGioHang SET so_luong = so_luong + ? WHERE id = ?',
        [so_luong, existingItem[0].id]
      );
    } else {
      // Chưa có -> Thêm mới
      await execute(
        'INSERT INTO ChiTietGioHang (gio_hang_id, san_pham_id, phan_loai, so_luong) VALUES (?, ?, ?, ?)',
        [cart.id, san_pham_id, phan_loai, so_luong]
      );
    }

    // Cập nhật tổng tiền
    await updateCartTotal(cart.id);

    res.status(200).json({ message: 'Đã thêm vào giỏ hàng' });
  } catch (error) {
    console.error('Lỗi thêm vào giỏ hàng:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// PUT /api/cart/update
export const updateCartItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id, so_luong } = req.body;

    if (!id || so_luong === undefined) {
      return res.status(400).json({ message: 'Dữ liệu không hợp lệ' });
    }

    const cart = await getOrCreateCart(userId);

    if (so_luong <= 0) {
      // Nếu số lượng <= 0 thì xóa luôn
      await execute(
        'DELETE FROM ChiTietGioHang WHERE gio_hang_id = ? AND id = ?',
        [cart.id, id]
      );
    } else {
      // Cập nhật số lượng
      await execute(
        'UPDATE ChiTietGioHang SET so_luong = ? WHERE gio_hang_id = ? AND id = ?',
        [so_luong, cart.id, id]
      );
    }

    await updateCartTotal(cart.id);
    res.status(200).json({ message: 'Cập nhật số lượng thành công' });
  } catch (error) {
    console.error('Lỗi cập nhật giỏ hàng:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// DELETE /api/cart/remove/:san_pham_id
export const removeFromCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const cart = await getOrCreateCart(userId);

    await execute(
      'DELETE FROM ChiTietGioHang WHERE gio_hang_id = ? AND id = ?',
      [cart.id, id]
    );

    await updateCartTotal(cart.id);
    res.status(200).json({ message: 'Đã xóa sản phẩm khỏi giỏ' });
  } catch (error) {
    console.error('Lỗi xóa sản phẩm khỏi giỏ:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
