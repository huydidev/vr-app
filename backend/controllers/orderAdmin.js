import { query, execute } from '../config/db.js';
import { sendSystemMessage } from './chatController.js';
export const getAllOrders = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const orders = await query(`
      SELECT 
        d.id, d.tong_tien, d.phuong_thuc_thanh_toan, d.trang_thai, d.thoi_gian_tao,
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
    
    if (trang_thai === 4 && currentStatus !== 4) {
      await execute('BEGIN EXCLUSIVE TRANSACTION');
      try {
        const orderItems = await query('SELECT * FROM ChiTietDonHang WHERE don_hang_id = ?', [id]);
        for (const item of orderItems) {
          const qty = Number(item.so_luong) || 0;
          if (qty <= 0) continue;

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
    console.error('Lỗi cập nhật trạng thái đơn hàng:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
