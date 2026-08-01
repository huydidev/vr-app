import sqlite3 from 'sqlite3';
import path from 'path';

const dbPath = path.resolve('./database.db');
const db = new sqlite3.Database(dbPath);

db.all("PRAGMA table_info(SanPham);", (err, rows) => {
  if (err) console.error(err);
  else console.log(rows);
});
