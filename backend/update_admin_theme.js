const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '../frontend/src/pages/admin');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx'));

let changedFiles = 0;

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // Replace bg colors
  content = content.replace(/bg-blue-600/g, 'bg-[#1e3a8a]');
  content = content.replace(/hover:bg-blue-700/g, 'hover:bg-blue-800');
  
  // Replace text colors
  // Note: we might not want to replace ALL text-blue-600 if they are links, but the user wants #1e3a8a.
  // Actually text-blue-600 is often used for important texts. We'll replace it to match the theme.
  content = content.replace(/text-blue-600/g, 'text-[#1e3a8a]');
  content = content.replace(/border-blue-600/g, 'border-[#1e3a8a]');
  content = content.replace(/shadow-blue-600/g, 'shadow-blue-800');

  // Replace indigo (just in case)
  content = content.replace(/bg-indigo-600/g, 'bg-[#1e3a8a]');
  content = content.replace(/hover:bg-indigo-700/g, 'hover:bg-blue-800');
  content = content.replace(/text-indigo-600/g, 'text-[#1e3a8a]');

  // Replace SVG + Thêm with just "+ Thêm"
  // Look for exactly the SVG string followed by Thêm...
  const svgRegex = /<svg className="w-5 h-5"[^>]*><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" \/><\/svg>\s*(Thêm[^\n<]*)/g;
  content = content.replace(svgRegex, "+ $1");

  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${file}`);
    changedFiles++;
  }
}

console.log(`Finished updating ${changedFiles} files.`);
