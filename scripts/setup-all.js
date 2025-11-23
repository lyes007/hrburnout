const { execSync } = require('child_process');
const path = require('path');

console.log('🚀 Setting up Manager Dashboard...\n');

// Run copy scripts
console.log('1. Copying dataset...');
try {
  require('./copy-dataset.js');
} catch (e) {
  console.error('Error copying dataset:', e.message);
}

console.log('\n2. Copying model files...');
try {
  require('./copy-models.js');
} catch (e) {
  console.error('Error copying models:', e.message);
}

console.log('\n✅ Setup complete!');
console.log('\nNext steps:');
console.log('1. Run: pnpm install (or npm install)');
console.log('2. Run: pnpm dev (or npm run dev)');
console.log('3. Open: http://localhost:3000');

