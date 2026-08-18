import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('d:/Project/vr-app/backend/vr_store.db');

db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, rows) => {
  if (err) {
    console.error(err);
    return;
  }
  console.log("TABLES IN DB:");
  rows.forEach(r => console.log(r.name));
  
  // also check if there's any table with cathe or chitiet
  const targetTable = rows.find(r => r.name.toLowerCase().includes('cathe') || r.name.toLowerCase().includes('chitiet') || r.name.toLowerCase().includes('serial'));
  if (targetTable) {
    db.all(`PRAGMA table_info(${targetTable.name})`, (err, cols) => {
      console.log(`\nColumns in ${targetTable.name}:`);
      console.log(cols);
    });
  }
});
