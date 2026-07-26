import express from 'express';
import { getAllPosts, getPostById } from '../controllers/postController.js';

const router = express.Router();

// Lấy danh sách bài viết (Public)
router.get('/', getAllPosts);

// Lấy chi tiết bài viết (Public)
router.get('/:id', getPostById);

export default router;
