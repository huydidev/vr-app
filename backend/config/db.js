import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Kết nối tới file database.db ở thư mục gốc của project
const dbPath = path.resolve(__dirname, '../../database.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Lỗi kết nối cơ sở dữ liệu SQLite:', err.message);
  } else {
    console.log('Đã kết nối thành công tới SQLite Database.');
  }
});

export const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        const formattedRows = rows?.map(row => {
          if (!row || typeof row !== 'object') return row;
          const newRow = { ...row };
          for (const key in newRow) {
            if (typeof newRow[key] === 'string' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(\.\d+)?$/.test(newRow[key])) {
              newRow[key] = newRow[key].replace(' ', 'T') + 'Z';
            }
          }
          return newRow;
        });
        resolve(formattedRows);
      }
    });
  });
};

export const execute = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) {
        reject(err);
      } else {
        resolve(this); // this.lastID, this.changes
      }
    });
  });
};

export default db;
