const fs = require('fs');
const path = require('path');

const text = fs.readFileSync('veltro.md', 'utf8').replace(/\r\n/g, '\n');
const blocks = text.matchAll(/^\*\*`([^`]+)`\*\*.*\n+```\w*\n([\s\S]*?)^```/gm);
let count = 0;

for (const [, file, code] of blocks) {
  // don't overwrite a .env you have already filled in
  if (file === '.env' && fs.existsSync(file) && fs.readFileSync(file, 'utf8').trim()) continue;

  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, code);
  if (file === '.env') {
    fs.writeFileSync('.env.example', code.replace(/^(MONGO_URI|JWT_ACCESS_SECRET)=.*$/gm, '$1='));
  }
  console.log('Wrote', file);
  count++;
}

console.log(`${count} files written`);