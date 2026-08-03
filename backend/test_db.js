import fs from 'fs';
import sqlite3 from 'sqlite3';

const dbPath = './database.sqlite';
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error(err);
});

db.all(`
      SELECT 
        d.id, d.tong_tien, d.phuong_thuc_thanh_toan, d.trang_thai, d.thoi_gian_tao,
        dc.nguoi_nhan, dc.so_dien_thoai, dc.so_nha_ten_duong,
        nd.ho_ten as ten_nguoi_dung
      FROM DonHang d
      JOIN DiaChi dc ON d.dia_chi_id = dc.id
      JOIN NguoiDung nd ON d.nguoi_dung_id = nd.id
      ORDER BY d.thoi_gian_tao DESC
`, (err, rows) => {
    if (err) {
        fs.writeFileSync('error_log.txt', err.message);
    } else {
        fs.writeFileSync('error_log.txt', 'Success: ' + rows.length);
    }
    process.exit();
});
