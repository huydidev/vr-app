import express from 'express';
import { 
  getSuppliers, 
  createSupplier, 
  updateSupplier, 
  deleteSupplier, 
  getImportHistory, 
  getImportTicketDetails,
  createImportBatch 
} from '../controllers/importController.js';
import { authMiddleware } from '../controllers/authController.js';

const router = express.Router();

router.get('/suppliers', authMiddleware, getSuppliers);
router.post('/suppliers', authMiddleware, createSupplier);
router.put('/suppliers/:id', authMiddleware, updateSupplier);
router.delete('/suppliers/:id', authMiddleware, deleteSupplier);

router.get('/history', authMiddleware, getImportHistory);
router.get('/history/:id', authMiddleware, getImportTicketDetails);
router.post('/batch', authMiddleware, createImportBatch);

export default router;
