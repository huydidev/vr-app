import express from 'express';
import { upload, isCloudinaryEnabled, uploadToCloudinary } from '../middleware/uploadMiddleware.js';
import { authMiddleware } from '../controllers/authController.js';
import multer from 'multer';

const router = express.Router();

const handleMulterUpload = (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ message: `Lỗi upload: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ message: err.message });
    }
    next();
  });
};

const getUploadedFileUrl = async (file) => {
  if (isCloudinaryEnabled) {
    return await uploadToCloudinary(file);
  }
  return `/uploads/${file.filename}`;
};

// API Upload file (Chỉ Admin mới được upload)
router.post('/', authMiddleware, handleMulterUpload, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Chỉ Admin mới có quyền tải lên' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Vui lòng chọn một file' });
    }

    const fileUrl = await getUploadedFileUrl(req.file);
    res.status(200).json({
      message: 'Upload thành công',
      url: fileUrl,
    });
  } catch (error) {
    console.error('Lỗi upload route:', error);
    res.status(500).json({ message: 'Lỗi server khi tải file' });
  }
});

// API Upload file cho Khách hàng (Không yêu cầu Admin)
router.post('/customer', authMiddleware, handleMulterUpload, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Vui lòng chọn một file' });
    }

    const fileUrl = await getUploadedFileUrl(req.file);
    res.status(200).json({
      message: 'Upload thành công',
      url: fileUrl,
    });
  } catch (error) {
    console.error('Lỗi upload route customer:', error);
    res.status(500).json({ message: 'Lỗi server khi tải file' });
  }
});

export default router;
