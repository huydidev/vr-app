import express from 'express';
import { upload } from '../middleware/uploadMiddleware.js';
import { authMiddleware } from '../controllers/authController.js';
import multer from 'multer';
import fs from 'fs';

const router = express.Router();

// API Upload file (Chỉ Admin mới được upload)
router.post('/', authMiddleware, (req, res, next) => {
  fs.appendFileSync('upload-debug.log', `[${new Date().toISOString()}] POST /api/upload - Bắt đầu xử lý multer\n`);
  upload.single('file')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      fs.appendFileSync('upload-debug.log', `[${new Date().toISOString()}] Lỗi Multer: ${err.message}\n`);
      console.error('Multer error:', err);
      return res.status(400).json({ message: `Lỗi upload: ${err.message}` });
    } else if (err) {
      fs.appendFileSync('upload-debug.log', `[${new Date().toISOString()}] Lỗi fileFilter: ${err.message}\n`);
      console.error('Unknown upload error:', err);
      return res.status(400).json({ message: err.message });
    }
    fs.appendFileSync('upload-debug.log', `[${new Date().toISOString()}] Multer OK, body: ${JSON.stringify(req.body)}, file: ${req.file ? req.file.originalname : 'none'}\n`);
    next();
  });
}, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      fs.appendFileSync('upload-debug.log', `[${new Date().toISOString()}] Lỗi: Không phải admin\n`);
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền tải lên' });
    }

    if (!req.file) {
      fs.appendFileSync('upload-debug.log', `[${new Date().toISOString()}] Lỗi: req.file is undefined\n`);
      return res.status(400).json({ message: 'Vui lòng chọn một file' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    fs.appendFileSync('upload-debug.log', `[${new Date().toISOString()}] Upload thành công: ${fileUrl}\n`);
    
    res.status(200).json({ 
      message: 'Upload thành công',
      url: fileUrl 
    });
  } catch (error) {
    fs.appendFileSync('upload-debug.log', `[${new Date().toISOString()}] Lỗi Catch Route: ${error.message}\n`);
    console.error('Lỗi upload route:', error);
    res.status(500).json({ message: 'Lỗi server khi tải file' });
  }
});

// API Upload file cho Khách hàng (Không yêu cầu Admin)
router.post('/customer', authMiddleware, (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ message: `Lỗi upload: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ message: err.message });
    }
    next();
  });
}, (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Vui lòng chọn một file' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    
    res.status(200).json({ 
      message: 'Upload thành công',
      url: fileUrl 
    });
  } catch (error) {
    console.error('Lỗi upload route customer:', error);
    res.status(500).json({ message: 'Lỗi server khi tải file' });
  }
});

export default router;
