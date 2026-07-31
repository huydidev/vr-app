import { execute } from './config/db.js';

async function migrate() {
  try {
    console.log('Creating ThuocTinhSanPham table...');
    await execute(`
      CREATE TABLE IF NOT EXISTS ThuocTinhSanPham (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        loai VARCHAR(50) NOT NULL,
        ten VARCHAR(100) NOT NULL,
        gia_tri VARCHAR(255)
      )
    `);
    
    console.log('Altering SanPham table...');
    try {
      await execute('ALTER TABLE SanPham ADD COLUMN ds_kich_thuoc TEXT');
      console.log('Added ds_kich_thuoc');
    } catch(e) { console.log('Column ds_kich_thuoc might exist'); }
    try {
      await execute('ALTER TABLE SanPham ADD COLUMN ds_mau_sac TEXT');
      console.log('Added ds_mau_sac');
    } catch(e) { console.log('Column ds_mau_sac might exist'); }
    try {
      await execute('ALTER TABLE SanPham ADD COLUMN ds_chat_lieu TEXT');
      console.log('Added ds_chat_lieu');
    } catch(e) { console.log('Column ds_chat_lieu might exist'); }
    
    console.log('Migration done.');
    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
}
migrate();
