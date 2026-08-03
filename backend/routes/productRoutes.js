import express from 'express';
import { 
  getAllProducts, 
  getProductById, 
  createProduct, 
  updateProduct, 
  deleteProduct,
  updateProductPrice,
  getProductPriceHistory,
  getProductStockHistory,
  addProductStock,
  deleteProductStockHistory,
  getCategories
} from '../controllers/productController.js';
import { authMiddleware } from '../controllers/authController.js';

import { query } from '../config/db.js';
const router = express.Router();

router.get('/schema', async (req, res) => {
  try {
    const data = await query('PRAGMA table_info(LichSuNhapHang)');
    const allData = await query('SELECT * FROM LichSuNhapHang ORDER BY id DESC LIMIT 5');
    res.json({ schema: data, records: allData });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Public Routes (Khách hàng xem)
router.get('/categories', getCategories);
router.get('/', getAllProducts);
router.get('/:id', getProductById);

// Protected Routes (Chỉ Admin)
router.post('/', authMiddleware, createProduct);
router.put('/:id', authMiddleware, updateProduct);
router.delete('/:id', authMiddleware, deleteProduct);

// API Lịch sử giá & Tồn kho
router.get('/:id/price-history', authMiddleware, getProductPriceHistory);
router.put('/:id/price', authMiddleware, updateProductPrice);
router.get('/:id/stock-history', authMiddleware, getProductStockHistory);
router.delete('/:id/stock-history/:historyId', authMiddleware, deleteProductStockHistory);
router.post('/:id/add-stock', authMiddleware, addProductStock);

export default router;
