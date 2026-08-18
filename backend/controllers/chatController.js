import { execute, query } from '../config/db.js';

// Helper để gửi tin nhắn hệ thống (Đơn hàng, Bảo hành...)
export const sendSystemMessage = async (userId, senderId, msgType, content, extraData = {}) => {
  try {
    if (!userId) return;
    const jsonExtra = typeof extraData === 'string' ? extraData : JSON.stringify(extraData || {});
    await execute(`
      INSERT INTO TinNhan (nguoi_dung_id, nguoi_gui_id, loai_tin_nhan, noi_dung, du_lieu_kem_theo)
      VALUES (?, ?, ?, ?, ?)
    `, [userId, senderId, msgType, content, jsonExtra]);
  } catch (err) {
    console.error('Lỗi khi ghi nhận tin nhắn tự động vào Chat:', err);
  }
};

// KHÁCH HÀNG: Lấy đoạn chat cố định của mình với Admin
export const getMyMessages = async (req, res) => {
  try {
    const userId = req.user.id;
    const messages = await query(`
      SELECT * FROM TinNhan 
      WHERE nguoi_dung_id = ? 
      ORDER BY thoi_gian_tao ASC
    `, [userId]);

    // Nhánh xử lý parse JSON
    const result = messages.map(msg => {
      let extra = null;
      try {
        extra = msg.du_lieu_kem_theo ? JSON.parse(msg.du_lieu_kem_theo) : null;
      } catch (e) {
        extra = null;
      }
      return { ...msg, extra };
    });

    res.json(result);
  } catch (error) {
    console.error('Lỗi tải tin nhắn của khách hàng:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// KHÁCH HÀNG: Gửi tin nhắn cho Admin
export const sendMessageFromCustomer = async (req, res) => {
  try {
    const userId = req.user.id;
    const { noi_dung } = req.body;

    if (!noi_dung || !noi_dung.trim()) {
      return res.status(400).json({ message: 'Nội dung không được rỗng' });
    }

    // 1. Kiểm tra tin nhắn cuối cùng trong đoạn chat trước khi lưu tin nhắn mới
    const lastMsgs = await query(`
      SELECT thoi_gian_tao 
      FROM TinNhan 
      WHERE nguoi_dung_id = ? 
      ORDER BY thoi_gian_tao DESC 
      LIMIT 1
    `, [userId]);

    // 2. Lưu tin nhắn của khách hàng
    await execute(`
      INSERT INTO TinNhan (nguoi_dung_id, nguoi_gui_id, loai_tin_nhan, noi_dung)
      VALUES (?, ?, 'TEXT', ?)
    `, [userId, userId, noi_dung.trim()]);

    // 3. Kiểm tra xem có cần gửi tin nhắn tự động trả lời không
    let shouldAutoReply = false;
    if (!lastMsgs || lastMsgs.length === 0) {
      // Tin nhắn đầu tiên của cuộc trò chuyện
      shouldAutoReply = true;
    } else {
      // Nếu đã có tin nhắn trước đó, kiểm tra khoảng thời gian từ tin nhắn cuối đến hiện tại (>= 2 tiếng = 7200000 ms)
      const lastTime = new Date(lastMsgs[0].thoi_gian_tao).getTime();
      const now = Date.now();
      if (!isNaN(lastTime) && (now - lastTime) >= 2 * 60 * 60 * 1000) {
        shouldAutoReply = true;
      }
    }

    if (shouldAutoReply) {
      const autoReplyContent = "Chào bạn! Cảm ơn bạn đã liên hệ. Vui lòng chờ đợi, nhân viên sẽ sớm hỗ trợ bạn nhé!";
      await execute(`
        INSERT INTO TinNhan (nguoi_dung_id, nguoi_gui_id, loai_tin_nhan, noi_dung)
        VALUES (?, 'ADMIN', 'TEXT', ?)
      `, [userId, autoReplyContent]);
    }

    res.status(201).json({ message: 'Gửi tin nhắn thành công' });
  } catch (error) {
    console.error('Lỗi gửi tin nhắn của khách:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// ADMIN: Lấy danh sách khách hàng đang có đoạn chat
export const getAllConversations = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    // Danh sách khách hàng kèm thông tin tin nhắn mới nhất
    const users = await query(`
      SELECT 
        nd.id as nguoi_dung_id, nd.ho_ten, nd.so_dien_thoai,
        (SELECT noi_dung FROM TinNhan WHERE nguoi_dung_id = nd.id ORDER BY thoi_gian_tao DESC LIMIT 1) as tin_nhan_cuoi,
        (SELECT thoi_gian_tao FROM TinNhan WHERE nguoi_dung_id = nd.id ORDER BY thoi_gian_tao DESC LIMIT 1) as thoi_gian_cuoi,
        (SELECT COUNT(*) FROM TinNhan WHERE nguoi_dung_id = nd.id AND nguoi_gui_id != 'ADMIN' AND da_doc = 0) as so_chua_doc
      FROM NguoiDung nd
      WHERE (nd.role != 'admin' OR nd.id IN (SELECT DISTINCT nguoi_dung_id FROM TinNhan))
      ORDER BY (CASE WHEN thoi_gian_cuoi IS NULL THEN 1 ELSE 0 END), thoi_gian_cuoi DESC, nd.id DESC
    `);

    res.json(users);
  } catch (error) {
    console.error('Lỗi tải danh sách đoạn chat admin:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// ADMIN: Lấy chi tiết tin nhắn với 1 khách hàng cụ thể
export const getConversationMessages = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const { userId } = req.params;

    // Đánh dấu đã đọc các tin nhắn từ khách
    await execute(`
      UPDATE TinNhan SET da_doc = 1 
      WHERE nguoi_dung_id = ? AND nguoi_gui_id != 'ADMIN'
    `, [userId]);

    const messages = await query(`
      SELECT * FROM TinNhan 
      WHERE nguoi_dung_id = ? 
      ORDER BY thoi_gian_tao ASC
    `, [userId]);

    const result = messages.map(msg => {
      let extra = null;
      try {
        extra = msg.du_lieu_kem_theo ? JSON.parse(msg.du_lieu_kem_theo) : null;
      } catch (e) {
        extra = null;
      }
      return { ...msg, extra };
    });

    res.json(result);
  } catch (error) {
    console.error('Lỗi tải chi tiết đoạn chat của khách:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// ADMIN: Gửi tin nhắn phản hồi cho 1 khách hàng
export const sendMessageFromAdmin = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện' });
    }

    const { userId } = req.params;
    const { noi_dung } = req.body;

    if (!noi_dung || !noi_dung.trim()) {
      return res.status(400).json({ message: 'Nội dung không được rỗng' });
    }

    await execute(`
      INSERT INTO TinNhan (nguoi_dung_id, nguoi_gui_id, loai_tin_nhan, noi_dung)
      VALUES (?, 'ADMIN', 'TEXT', ?)
    `, [userId, noi_dung.trim()]);

    res.status(201).json({ message: 'Gửi tin nhắn phản hồi thành công' });
  } catch (error) {
    console.error('Lỗi admin gửi phản hồi chat:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
