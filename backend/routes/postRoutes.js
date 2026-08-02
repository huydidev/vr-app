import express from 'express';
import { getAllPosts, getPostById, createPost, updatePost, deletePost, toggleHomeDisplay } from '../controllers/postController.js';
import { authMiddleware } from '../controllers/authController.js';

const router = express.Router();

// Lấy danh sách bài viết (Public)
router.get('/', getAllPosts);

// Lấy chi tiết bài viết (Public)
router.get('/:id', getPostById);

// Thêm bài viết mới (Admin Only)
router.post('/', authMiddleware, createPost);

// Cập nhật bài viết (Admin Only)
router.put('/:id', authMiddleware, updatePost);

// Xóa bài viết (Admin Only)
router.delete('/:id', authMiddleware, deletePost);

// Đóng mở hiển thị trang chủ (Admin Only)
router.patch('/:id/toggle-home', authMiddleware, toggleHomeDisplay);

export default router;
