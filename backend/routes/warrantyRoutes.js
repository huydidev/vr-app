import express from 'express';
import { 
  createWarrantyRequest, 
  getMyWarrantyRequests, 
  getAllWarrantyRequests, 
  updateWarrantyRequest 
} from '../controllers/warrantyController.js';
import { authMiddleware } from '../controllers/authController.js';

const router = express.Router();

// Khách hàng
router.post('/requests', authMiddleware, createWarrantyRequest);
router.get('/my-requests', authMiddleware, getMyWarrantyRequests);

// Quản lý bảo hành (Admin) - Quyền Admin sẽ được kiểm tra bên trong Controller
router.get('/requests', authMiddleware, getAllWarrantyRequests);
router.put('/requests/:id', authMiddleware, updateWarrantyRequest);

export default router;
