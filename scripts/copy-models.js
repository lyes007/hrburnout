const fs = require('fs');
const path = require('path');

// Copy model files from project root to manager-dashboard/models/
const modelFiles = [
  'best_burnout_model.pkl',
  'label_encoder_gender.pkl',
  'label_encoder_company.pkl',
  'feature_columns.json'
];

const modelsDir = path.join(__dirname, '..', 'models');
const projectRoot = path.join(__dirname, '..', '..');

// Create models directory if it doesn't exist
if (!fs.existsSync(modelsDir)) {
  fs.mkdirSync(modelsDir, { recursive: true });
  console.log(`✅ Created directory: ${modelsDir}`);
}

let copied = 0;
let missing = 0;

modelFiles.forEach(file => {
  const sourcePath = path.join(projectRoot, file);
  const destPath = path.join(modelsDir, file);
  
  if (fs.existsSync(sourcePath)) {
    fs.copyFileSync(sourcePath, destPath);
    console.log(`✅ Copied: ${file}`);
    copied++;
  } else {
    console.log(`⚠️  Not found: ${file}`);
    console.log(`   Expected at: ${sourcePath}`);
    missing++;
  }
});

console.log(`\n📊 Summary: ${copied} files copied, ${missing} files missing`);

if (missing > 0) {
  console.log(`\n⚠️  Note: Some model files are missing.`);
  console.log(`   You need to run the Jupyter notebook first to generate these files.`);
  console.log(`   Or copy them manually from the project root.`);
}

