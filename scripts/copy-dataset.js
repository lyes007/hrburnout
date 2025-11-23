const fs = require('fs');
const path = require('path');

// Copy dataset from project root to manager-dashboard/data/
const sourcePath = path.join(__dirname, '..', '..', 'DATASET 1', 'train.csv');
const destPath = path.join(__dirname, '..', 'data', 'train.csv');

// Create data directory if it doesn't exist
const dataDir = path.dirname(destPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
  console.log(`✅ Created directory: ${dataDir}`);
}

// Copy file
if (fs.existsSync(sourcePath)) {
  fs.copyFileSync(sourcePath, destPath);
  console.log(`✅ Copied dataset from: ${sourcePath}`);
  console.log(`   To: ${destPath}`);
  
  // Check file size
  const stats = fs.statSync(destPath);
  console.log(`   File size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
} else {
  console.error(`❌ Source file not found: ${sourcePath}`);
  console.log(`   Please ensure DATASET 1/train.csv exists in the project root`);
  process.exit(1);
}

