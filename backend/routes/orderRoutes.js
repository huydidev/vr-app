import express from 'express';
import { createOrder, getMyOrders, getAllOrders, updateOrderStatus, getOrderStats, getOrderById, getMyAddresses, applyPromo, mockPayment } from '../controllers/orderController.js';
import { authMiddleware } from '../controllers/authController.js';

const router = express.Router();

// Bắt buộc đăng nhập để sử dụng các API này
router.use(authMiddleware);

// Lấy danh sách địa chỉ cũ
router.get('/my-addresses', getMyAddresses);

// Lấy lịch sử đơn hàng của User đang đăng nhập
router.get('/my-orders', getMyOrders);

// Kiểm tra mã khuyến mãi
router.post('/apply-promo', applyPromo);

// Tạo đơn hàng mới
router.post('/', createOrder);

// Mock payment
router.post('/mock-payment', mockPayment);

// --- CÁC ROUTE CHO ADMIN ---
// Thống kê admin (Phải đặt trước /:id)
router.get('/stats', getOrderStats);

// Lấy toàn bộ đơn hàng
router.get('/', getAllOrders);

// Lấy chi tiết 1 đơn hàng
router.get('/:id', getOrderById);

// Cập nhật trạng thái đơn hàng
router.put('/:id/status', updateOrderStatus);

export default router;
