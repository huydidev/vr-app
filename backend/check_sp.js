import sqlite3 from 'sqlite3';
const db = new sqlite3.Database('./database.sqlite');
db.all("SELECT id, ten, mo_ta FROM SanPham ORDER BY id DESC LIMIT 2", (err, rows) => {
    if (err) console.error(err);
    console.log(JSON.stringify(rows, null, 2));
});
