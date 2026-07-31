import express from 'express';
import { getProductTypes, createProductType, updateProductType, deleteProductType } from '../controllers/productTypeController.js';
import { authMiddleware } from '../controllers/authController.js';

const router = express.Router();

router.get('/', getProductTypes);
router.post('/', authMiddleware, createProductType);
router.put('/:id', authMiddleware, updateProductType);
router.delete('/:id', authMiddleware, deleteProductType);

export default router;
