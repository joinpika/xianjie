const fs = require('fs');
const content = fs.readFileSync('src/components/vform/VFormDesigner.umd.min.js', 'utf8');
const slots1 = Array.from(content.matchAll(/\$slots\[["']([^"']+)["']\]/g)).map(m => m[1]);
const slots2 = Array.from(content.matchAll(/name(?:\"|\')?\s*:\s*["']([^"']+)["']/g)).map(m => m[1]);
const slots3 = Array.from(content.matchAll(/name:\s*([^,}]+)/g)).map(m => m[1].replace(/["']/g, ''));
const all = new Set([...slots1, ...slots2, ...slots3]);
console.log('Found slots length:', all.size);
console.log(Array.from(all).filter(s => s.toLowerCase().includes('button') || s.toLowerCase().includes('tool') || s.toLowerCase().includes('save')));
