import express from 'express';
import { register, login, getMe, authMiddleware, getAllCustomers, updateCustomer, updateProfile, changePassword } from '../controllers/authController.js';
import { query } from '../config/db.js';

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


router.get('/dump-db', async (req, res) => {
  try {
    const tables = await query("SELECT name FROM sqlite_master WHERE type='table'");
    const schema = {};
    for (const t of tables) {
      const cols = await query(`PRAGMA table_info(${t.name})`);
      schema[t.name] = cols;
    }
    res.json(schema);
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
