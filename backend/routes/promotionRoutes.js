import express from 'express';
import { 
  getAllPromotions, 
  createPromotion, 
  updatePromotion, 
  deletePromotion, 
  validatePromotion,
  getPublicPromotions,
  getPublicPromotionById,
  getPromotionsForUser
} from '../controllers/promotionController.js';
import { authMiddleware } from '../controllers/authController.js';

const router = express.Router();

// Lấy danh sách (Admin Only)
router.get('/', authMiddleware, getAllPromotions);

// Tạo mới (Admin Only)
router.post('/', authMiddleware, createPromotion);

// Cập nhật (Admin Only)
router.put('/:id', authMiddleware, updatePromotion);

// Xóa (Admin Only)
router.delete('/:id', authMiddleware, deletePromotion);

// Lấy danh sách công khai (Public)
router.get('/public', getPublicPromotions);

// Lấy danh sách cho user kèm trạng thái đã dùng
router.get('/for-user', authMiddleware, getPromotionsForUser);

// Lấy chi tiết khuyến mãi công khai (Public)
router.get('/public/:id', getPublicPromotionById);

// Validate Code (Public)
router.post('/validate', validatePromotion);

export default router;
