import express from 'express';
import { getCart, addToCart, updateCartItem, removeFromCart } from '../controllers/cartController.js';
import { authMiddleware } from '../controllers/authController.js';

const router = express.Router();

// Tất cả các thao tác giỏ hàng đều yêu cầu đăng nhập
router.use(authMiddleware);

router.get('/', getCart);
router.post('/add', addToCart);
router.put('/update', updateCartItem);
router.delete('/remove/:san_pham_id', removeFromCart);

export default router;
