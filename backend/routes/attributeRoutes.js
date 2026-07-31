import express from 'express';
import { getAttributes, createAttribute, updateAttribute, deleteAttribute } from '../controllers/attributeController.js';
import { authMiddleware } from '../controllers/authController.js';

const router = express.Router();

router.get('/', getAttributes);
router.post('/', authMiddleware, createAttribute);
router.put('/:id', authMiddleware, updateAttribute);
router.delete('/:id', authMiddleware, deleteAttribute);

export default router;
