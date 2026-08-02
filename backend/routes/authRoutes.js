import express from 'express';
import { register, login, getMe, authMiddleware, getAllCustomers, updateCustomer, updateProfile, changePassword } from '../controllers/authController.js';

const router = express.Router();

// Endpoint Đăng ký
router.post('/register', register);

// Endpoint Đăng nhập
router.post('/login', login);

// Routes yêu cầu đăng nhập
router.get('/me', authMiddleware, getMe);
router.put('/profile', authMiddleware, updateProfile);
router.put('/password', authMiddleware, changePassword);

// API Admin
router.get('/customers', authMiddleware, getAllCustomers);
router.put('/customers/:id', authMiddleware, updateCustomer);

export default router;
