const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('.js') || file.endsWith('.jsx')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk('./src');
let changedCount = 0;

files.forEach(file => {
  if (file.includes('config.js')) return; 

  let content = fs.readFileSync(file, 'utf8');
  // Check if file uses API_URL but does not import it
  if (content.includes('API_URL') && !content.includes('import { API_URL }')) {
    const dir = path.dirname(file);
    let relPath = path.relative(dir, './src/config.js').replace(/\\/g, '/');
    if (!relPath.startsWith('.')) relPath = './' + relPath;
    if (relPath.endsWith('.js')) relPath = relPath.slice(0, -3);

    const importStmt = `import { API_URL } from '${relPath}';\n`;
    
    // Thêm lên đầu file cho an toàn nhất
    content = importStmt + content;
    
    fs.writeFileSync(file, content);
    console.log(`Đã sửa import: ${file}`);
    changedCount++;
  }
});

console.log(`\nĐã chèn import API_URL thành công vào ${changedCount} files.`);
