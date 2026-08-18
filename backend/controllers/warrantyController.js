import { execute, query } from '../config/db.js';
import { sendSystemMessage } from './chatController.js';

// Khách hàng: Gửi yêu cầu bảo hành
export const createWarrantyRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    const { bao_hanh_id, ghi_chu, hinh_anh_url } = req.body;

    if (!bao_hanh_id) {
      return res.status(400).json({ message: 'Thiếu mã bảo hành' });
    }

    // Kiểm tra xem mã bảo hành có thuộc về user này không
    const baoHanh = await query(`
      SELECT b.id, s.ten as san_pham_ten
      FROM BaoHanh b
      JOIN DonHang d ON b.don_hang_id = d.id
      JOIN SanPham s ON b.san_pham_id = s.id
      WHERE b.id = ? AND d.nguoi_dung_id = ?
    `, [bao_hanh_id, userId]);

    if (baoHanh.length === 0) {
      return res.status(403).json({ message: 'Mã bảo hành không hợp lệ hoặc không thuộc về bạn' });
    }

    await execute(`
      INSERT INTO YeuCauBaoHanh (bao_hanh_id, nguoi_dung_id, ghi_chu_khach_hang, hinh_anh_url)
      VALUES (?, ?, ?, ?)
    `, [bao_hanh_id, userId, ghi_chu || '', hinh_anh_url || '']);

    await sendSystemMessage(
      userId,
      'SYSTEM',
      'WARRANTY',
      `Khách hàng gửi yêu cầu bảo hành mới - Mã BH: ${bao_hanh_id}`,
      {
        bao_hanh_id,
        san_pham_ten: baoHanh[0].san_pham_ten,
        trang_thai: 1,
        ghi_chu: ghi_chu || '',
        hinh_anh_url: hinh_anh_url || ''
      }
    );

    res.status(201).json({ message: 'Gửi yêu cầu bảo hành thành công' });
  } catch (error) {
    console.error('Lỗi tạo yêu cầu bảo hành:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// Khách hàng: Lấy danh sách yêu cầu của mình
export const getMyWarrantyRequests = async (req, res) => {
  try {
    const userId = req.user.id;
    const requests = await query(`
      SELECT y.*, s.ten as san_pham_ten
      FROM YeuCauBaoHanh y
      JOIN BaoHanh b ON y.bao_hanh_id = b.id
      JOIN SanPham s ON b.san_pham_id = s.id
      WHERE y.nguoi_dung_id = ?
      ORDER BY y.thoi_gian_tao DESC
    `, [userId]);
    res.json(requests);
  } catch (error) {
    console.error('Lỗi lấy yêu cầu bảo hành:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// Admin: Lấy tất cả yêu cầu bảo hành
export const getAllWarrantyRequests = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const requests = await query(`
      SELECT y.*, s.ten as san_pham_ten, nd.ho_ten, nd.so_dien_thoai,
             b.don_hang_id, b.ngay_mua, b.ngay_kich_hoat, b.thoi_han_thang, b.phan_loai as phan_loai_bao_hanh,
             dh.trang_thai as trang_thai_don_hang
      FROM YeuCauBaoHanh y
      JOIN BaoHanh b ON y.bao_hanh_id = b.id
      JOIN SanPham s ON b.san_pham_id = s.id
      JOIN NguoiDung nd ON y.nguoi_dung_id = nd.id
      LEFT JOIN DonHang dh ON b.don_hang_id = dh.id
      ORDER BY y.thoi_gian_tao DESC
    `);
    res.json(requests);
  } catch (error) {
    console.error('Lỗi lấy danh sách yêu cầu:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// Admin: Cập nhật trạng thái
export const updateWarrantyRequest = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }
    const { id } = req.params;
    const { trang_thai, ghi_chu_admin } = req.body;

    const current = await query(`
      SELECT y.id, y.nguoi_dung_id, y.bao_hanh_id, s.ten as san_pham_ten 
      FROM YeuCauBaoHanh y 
      JOIN BaoHanh b ON y.bao_hanh_id = b.id
      JOIN SanPham s ON b.san_pham_id = s.id
      WHERE y.id = ?
    `, [id]);
    if (current.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy yêu cầu' });
    }

    await execute(`
      UPDATE YeuCauBaoHanh 
      SET trang_thai = ?, ghi_chu_admin = ?, thoi_gian_cap_nhat = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [trang_thai, ghi_chu_admin || '', id]);

    const statusText = Number(trang_thai) === 4 ? 'Từ chối' : Number(trang_thai) === 3 ? 'Hoàn tất' : Number(trang_thai) === 2 ? 'Đang xử lý' : 'Chờ xử lý';
    await sendSystemMessage(
      current[0].nguoi_dung_id,
      'ADMIN',
      'WARRANTY',
      `Admin cập nhật yêu cầu bảo hành #${current[0].bao_hanh_id} - Trạng thái: ${statusText}`,
      {
        bao_hanh_id: current[0].bao_hanh_id,
        san_pham_ten: current[0].san_pham_ten,
        trang_thai: Number(trang_thai),
        ghi_chu: ghi_chu_admin || ''
      }
    );

    res.json({ message: 'Cập nhật thành công' });
  } catch (error) {
    console.error('Lỗi cập nhật trạng thái:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
