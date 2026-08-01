import sqlite3 from 'sqlite3';
const db = new sqlite3.Database('./database.db');
db.all("SELECT sql FROM sqlite_master WHERE type='trigger' OR type='view';", (err, rows) => {
  console.log(rows);
});
