# Fixing Prediction API Error (500)

## Problem
The prediction API is returning 500 errors because the model files are missing.

## Solution

### Step 1: Generate Model Files

First, you need to run the Jupyter notebook to generate the model files:

1. Open `Employee_Burnout_Prediction.ipynb` in Jupyter
2. Run all cells (especially Cell 26 which saves the model)
3. This will create:
   - `best_burnout_model.pkl`
   - `label_encoder_gender.pkl`
   - `label_encoder_company.pkl`
   - `feature_columns.json`

### Step 2: Copy Model Files

Run the copy script:
```bash
cd manager-dashboard
node scripts/copy-models.js
```

Or manually copy from project root to `manager-dashboard/models/`:
- `best_burnout_model.pkl`
- `label_encoder_gender.pkl`
- `label_encoder_company.pkl`
- `feature_columns.json`

### Step 3: Verify Files Exist

Check that all files are in place:
```bash
cd manager-dashboard
dir models
```

You should see all 4 files.

### Step 4: Test Python Script

Test the prediction script directly:
```bash
cd manager-dashboard
python lib/prediction.py
```

Then paste this JSON and press Enter:
```json
{"mentalFatigue":5.0,"resourceAllocation":6.0,"designation":2.0,"gender":"Male","companyType":"Service","wfhSetup":"Yes","tenureYears":17.0}
```

You should get a JSON response with `burnRate` and `riskLevel`.

### Step 5: Check Python Dependencies

Ensure all Python packages are installed:
```bash
pip install pandas numpy scikit-learn xgboost joblib
```

### Step 6: Restart Dev Server

After copying model files, restart the Next.js dev server:
```bash
pnpm dev
```

## Alternative: Fallback Prediction

If you can't generate model files right now, I can create a simple fallback prediction based on the formula from the notebook. Let me know if you want this option.

## Common Errors

### "Model not loaded"
- Model files don't exist in `models/` directory
- Solution: Copy model files (Step 2)

### "No module named 'xgboost'"
- Python dependencies not installed
- Solution: `pip install xgboost` (Step 5)

### "FileNotFoundError"
- Model file paths are incorrect
- Solution: Check file paths in `lib/prediction.py`

### "ValueError: y contains previously unseen labels"
- Label encoder doesn't recognize gender/company type
- Solution: Ensure encoders are from the same training run

## Debugging

Check the Next.js server console for detailed error messages. The improved error handling will now show:
- Python script errors
- Model loading errors
- Prediction errors

Look for these in your terminal where `pnpm dev` is running.

