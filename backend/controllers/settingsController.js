import { query, execute } from '../config/db.js';

// GET /api/settings
export const getSettings = async (req, res) => {
  try {
    const rows = await query("SELECT key, value FROM CaiDat");
    
    // Chuyển mảng key-value thành object để frontend dễ sử dụng
    const settingsObj = {};
    rows.forEach(row => {
      settingsObj[row.key] = row.value;
    });
    
    res.json(settingsObj);
  } catch (error) {
    console.error("Lỗi lấy cấu hình:", error);
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
};

// PUT /api/settings
export const updateSettings = async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: "Chỉ Admin mới có quyền thực hiện" });
  }

  const updates = req.body;
  
  if (!updates || typeof updates !== 'object') {
    return res.status(400).json({ message: "Dữ liệu không hợp lệ" });
  }

  try {
    await execute('BEGIN EXCLUSIVE TRANSACTION');
    
    for (const [key, value] of Object.entries(updates)) {
      // Cập nhật hoặc chèn mới (UPSERT pattern cho SQLite)
      await execute(
        `INSERT INTO CaiDat (key, value, updated_at) 
         VALUES (?, ?, CURRENT_TIMESTAMP) 
         ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=CURRENT_TIMESTAMP`,
        [key, String(value)]
      );
    }
    
    await execute('COMMIT');
    res.json({ message: "Cập nhật thành công" });
  } catch (error) {
    await execute('ROLLBACK');
    console.error("Lỗi cập nhật cấu hình:", error);
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
};
