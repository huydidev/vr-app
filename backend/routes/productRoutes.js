import express from 'express';
import { 
  getAllProducts, 
  getProductById, 
  createProduct, 
  updateProduct, 
  deleteProduct 
} from '../controllers/productController.js';
import { authMiddleware } from '../controllers/authController.js';

const router = express.Router();

// Public Routes (Khách hàng xem)
router.get('/', getAllProducts);
router.get('/:id', getProductById);

// Protected Routes (Chỉ Admin)
router.post('/', authMiddleware, createProduct);
router.put('/:id', authMiddleware, updateProduct);
router.delete('/:id', authMiddleware, deleteProduct);

export default router;
