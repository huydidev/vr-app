import fs from 'fs';
import path from 'path';

const SRC_DIR = './src';
const OLD_URL = 'http://localhost:5000';
const NEW_URL = '${import.meta.env.VITE_API_URL}';

function processDirectory(directory) {
  const files = fs.readdirSync(directory);

  for (const file of files) {
    const fullPath = path.join(directory, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      if (content.includes(OLD_URL)) {
        // Special case: replace fetch('http://localhost:5000...')
        // We will replace 'http://localhost:5000' with `${import.meta.env.VITE_API_URL}`
        // So 'http://localhost:5000/api/...' becomes `${import.meta.env.VITE_API_URL}/api/...`
        // We need to change the quotes from ' or " to ` if they are not already.
        
        // A simple string replace for all 'http://localhost:5000...' -> `${import.meta.env.VITE_API_URL}...`
        // We have cases like:
        // 'http://localhost:5000/api/auth/me'
        // `http://localhost:5000/api/products/${id}`
        // "http://localhost:5000/api/products"
        
        // Let's just blindly replace http://localhost:5000 with ${import.meta.env.VITE_API_URL} 
        // AND ensure the surrounding string is a template literal (`).
        // Since that's hard to regex perfectly, let's just use import.meta.env.VITE_API_URL directly 
        // by making a global replace and let the user fix any syntax errors, or better yet, do it safely.

        content = content.replace(/'http:\/\/localhost:5000([^']*)'/g, '`${import.meta.env.VITE_API_URL}$1`');
        content = content.replace(/"http:\/\/localhost:5000([^"]*)"/g, '`${import.meta.env.VITE_API_URL}$1`');
        content = content.replace(/`http:\/\/localhost:5000([^`]*)`/g, '`${import.meta.env.VITE_API_URL}$1`');

        fs.writeFileSync(fullPath, content, 'utf8');
        console.log('Updated:', fullPath);
      }
    }
  }
}

processDirectory(SRC_DIR);
console.log('Done!');
