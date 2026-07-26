import express from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController.js';
import { authMiddleware } from '../controllers/authController.js';

const router = express.Router();

// Lấy tất cả cài đặt (Bất kỳ ai cũng có thể đọc để hiển thị thông tin chung trên web)
router.get('/', getSettings);

// Chỉ Admin mới được phép cập nhật cài đặt
router.put('/', authMiddleware, updateSettings);

export default router;
