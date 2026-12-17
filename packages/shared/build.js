// Deliberately slow (8 s) so a cache hit is easy to see in the build log.
const fs = require('fs');
const end = Date.now() + 8000; while (Date.now() < end) {}
fs.mkdirSync('dist', { recursive: true });
fs.copyFileSync('src/index.js', 'dist/index.js');
console.log('shared: built dist/index.js (slow task, 8 s)');
