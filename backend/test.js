import { query } from './config/db.js';
query('PRAGMA table_info(LichSuNhapHang);').then(console.log);
