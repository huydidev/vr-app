import fs from 'fs';
const content = fs.readFileSync('./controllers/orderController.js', 'utf8');
console.log('Contains s.gia_ban:', content.includes('s.gia_ban'));
console.log('Contains s.gia as gia_ban:', content.includes('s.gia as gia_ban'));
