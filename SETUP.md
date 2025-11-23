# Setup Instructions

## Quick Start

1. **Install pnpm** (if not already installed):
   ```bash
   npm install -g pnpm
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

3. **Set up model files:**
   - Copy `best_burnout_model.pkl` to `manager-dashboard/models/`
   - Copy `label_encoder_gender.pkl` to `manager-dashboard/models/`
   - Copy `label_encoder_company.pkl` to `manager-dashboard/models/`
   - Copy `feature_columns.json` to `manager-dashboard/models/`

4. **Set up data file:**
   - Copy `DATASET 1/train.csv` to `manager-dashboard/data/train.csv`

5. **Run the development server:**
   ```bash
   pnpm dev
   ```

6. **Open your browser:**
   - Navigate to `http://localhost:3000`

## Directory Structure

```
manager-dashboard/
├── models/              # Place model files here
│   ├── best_burnout_model.pkl
│   ├── label_encoder_gender.pkl
│   ├── label_encoder_company.pkl
│   └── feature_columns.json
├── data/                # Place dataset here
│   └── train.csv
├── app/                 # Next.js app directory
├── components/         # React components
├── lib/                 # Python prediction script
└── package.json
```

## Troubleshooting

### Python not found
- Ensure Python 3.8+ is installed and in PATH
- Test with: `python --version`

### Model files not found
- Ensure all model files are in the `models/` directory
- Check file paths in `lib/prediction.py`

### CSV parsing errors
- Ensure `train.csv` is in the `data/` directory
- Check CSV format matches expected structure

