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
  if (file.includes('config.js')) return; // skip config.js itself

  let content = fs.readFileSync(file, 'utf8');
  if (content.includes('import.meta.env.VITE_API_URL')) {
    // Determine relative path to config.js
    const dir = path.dirname(file);
    let relPath = path.relative(dir, './src/config.js').replace(/\\/g, '/');
    if (!relPath.startsWith('.')) relPath = './' + relPath;
    if (relPath.endsWith('.js')) relPath = relPath.slice(0, -3); // remove .js extension

    // Add import statement if not exists
    if (!content.includes('API_URL')) {
      const importStmt = `import { API_URL } from '${relPath}';\n`;
      const lastImportIndex = content.lastIndexOf('import ');
      if (lastImportIndex !== -1) {
        const endOfImport = content.indexOf('\n', lastImportIndex);
        content = content.slice(0, endOfImport + 1) + importStmt + content.slice(endOfImport + 1);
      } else {
        content = importStmt + content;
      }
    }

    // Replace all instances
    content = content.replace(/import\.meta\.env\.VITE_API_URL/g, 'API_URL');
    
    fs.writeFileSync(file, content);
    console.log(`Đã cập nhật: ${file}`);
    changedCount++;
  }
});

console.log(`\nHoàn tất! Đã sửa ${changedCount} files để sử dụng API_URL từ config.`);
