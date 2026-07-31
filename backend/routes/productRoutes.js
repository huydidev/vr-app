import express from 'express';
import { 
  getAllProducts, 
  getProductById, 
  createProduct, 
  updateProduct, 
  deleteProduct,
  updateProductPrice,
  getProductPriceHistory,
  getCategories
} from '../controllers/productController.js';
import { authMiddleware } from '../controllers/authController.js';

const router = express.Router();

// Public Routes (Khách hàng xem)
router.get('/categories', getCategories);
router.get('/', getAllProducts);
router.get('/:id', getProductById);

// Protected Routes (Chỉ Admin)
router.post('/', authMiddleware, createProduct);
router.put('/:id', authMiddleware, updateProduct);
router.delete('/:id', authMiddleware, deleteProduct);

// API Lịch sử giá
router.get('/:id/price-history', authMiddleware, getProductPriceHistory);
router.put('/:id/price', authMiddleware, updateProductPrice);

export default router;
