import express from 'express';
import { register, login, getMe, authMiddleware, getAllCustomers } from '../controllers/authController.js';

const router = express.Router();

// Endpoint Đăng ký
router.post('/register', register);

// Endpoint Đăng nhập
router.post('/login', login);

// Endpoint Lấy thông tin User hiện tại (yêu cầu token)
router.get('/me', authMiddleware, getMe);

// Endpoint Lấy danh sách Khách hàng (Admin Only)
router.get('/customers', authMiddleware, getAllCustomers);

export default router;
