import sqlite3 from 'sqlite3';
import fs from 'fs';
import path from 'path';

const db = new sqlite3.Database('d:/Project/vr-app/backend/vr_store.db');

db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, rows) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  
  let output = "TABLES:\n";
  rows.forEach(r => output += r.name + '\n');
  
  // also check if there's any table with cathe or chitiet
  const targetTable = rows.find(r => r.name.toLowerCase().includes('cathe') || r.name.toLowerCase().includes('chitiet') || r.name.toLowerCase().includes('serial'));
  
  if (targetTable) {
    db.all(`PRAGMA table_info(${targetTable.name})`, (err, cols) => {
      output += `\nColumns in ${targetTable.name}:\n` + JSON.stringify(cols, null, 2);
      fs.writeFileSync('d:/Project/vr-app/backend/db_dump.txt', output);
    });
  } else {
    // If not found, dump BaoHanh
    const baohanh = rows.find(r => r.name === 'BaoHanh');
    if (baohanh) {
       db.all(`PRAGMA table_info(BaoHanh)`, (err, cols) => {
          output += `\nColumns in BaoHanh:\n` + JSON.stringify(cols, null, 2);
          fs.writeFileSync('d:/Project/vr-app/backend/db_dump.txt', output);
       });
    } else {
      fs.writeFileSync('d:/Project/vr-app/backend/db_dump.txt', output);
    }
  }
});
