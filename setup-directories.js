const fs = require('fs');
const path = require('path');

// Create necessary directories
const directories = [
  'models',
  'data',
  'public'
];

directories.forEach(dir => {
  const dirPath = path.join(__dirname, dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`✅ Created directory: ${dir}`);
  } else {
    console.log(`📁 Directory already exists: ${dir}`);
  }
});

console.log('\n📋 Next steps:');
console.log('1. Copy model files to manager-dashboard/models/');
console.log('   - best_burnout_model.pkl');
console.log('   - label_encoder_gender.pkl');
console.log('   - label_encoder_company.pkl');
console.log('   - feature_columns.json');
console.log('\n2. Copy dataset to manager-dashboard/data/');
console.log('   - train.csv (from DATASET 1/train.csv)');
console.log('\n3. Run: pnpm install');
console.log('4. Run: pnpm dev');

