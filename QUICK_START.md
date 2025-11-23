# Quick Start Guide

## 🚀 Installation

1. **Install pnpm** (if not installed):
   ```bash
   npm install -g pnpm
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

3. **Set up Python environment** (for predictions):
   ```bash
   pip install pandas numpy scikit-learn xgboost joblib
   ```

4. **Copy model files** from project root to `manager-dashboard/models/`:
   - `best_burnout_model.pkl`
   - `label_encoder_gender.pkl`
   - `label_encoder_company.pkl`
   - `feature_columns.json`

5. **Copy dataset** to `manager-dashboard/data/`:
   - Copy `DATASET 1/train.csv` → `manager-dashboard/data/train.csv`

## 🎯 Running the App

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📋 Features

- ✅ View all employees with burn rate
- ✅ Filter by risk level (Low/Moderate/High)
- ✅ Search employees by ID
- ✅ Sort by burn rate, mental fatigue, or resource allocation
- ✅ Adjust features to reduce burn rate
- ✅ Real-time burn rate prediction
- ✅ Visual risk indicators

## 🎨 Usage

1. **View Dashboard**: See all employees with their current burn rate
2. **Filter/Search**: Use filters to find specific employees
3. **Adjust Features**: Click on an employee card to open adjustment panel
4. **See Predictions**: Adjust sliders to see predicted burn rate in real-time
5. **Apply Changes**: Click "Apply Changes" to update employee data

## 🔧 Troubleshooting

### Python not found
- Ensure Python 3.8+ is installed
- Add Python to PATH

### Model files missing
- Check `manager-dashboard/models/` directory
- Ensure all 4 files are present

### CSV not loading
- Check `manager-dashboard/data/train.csv` exists
- Verify CSV format matches expected structure

### Port 3000 already in use
- Change port: `pnpm dev -- -p 3001`

