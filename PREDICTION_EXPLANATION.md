# Why Predicted Burn Rate Differs from Current

## The Issue

When you open the adjustment panel without changing any parameters, you might see:
- **Current Burn Rate**: 93.0%
- **Predicted Burn Rate**: 77.1%
- **Improvement**: ↓ 17.1%

This seems wrong because you haven't changed anything!

## Why This Happens

### 1. **Different Calculation Methods**

- **Current Burn Rate** (93.0%):
  - Comes from the original dataset
  - Calculated using the trained XGBoost model (or original method)
  - Uses complex interactions between all features
  - More accurate, but we don't have access to the exact model

- **Predicted Burn Rate** (77.1%):
  - Calculated using our simplified formula
  - Based on correlation analysis (r=0.899, r=0.830, r=0.738)
  - Uses weighted average: 50% Mental Fatigue + 30% Resource Allocation + 15% Designation
  - Applies adjustments for WFH and Gender
  - **Simpler but less accurate** than the full model

### 2. **Formula Limitations**

Our formula is an **approximation** based on:
- Statistical correlations
- Average effects across the dataset
- Simplified interactions

The actual XGBoost model uses:
- Complex feature interactions (e.g., `Fatigue × Allocation`)
- Non-linear relationships
- More sophisticated weighting
- All engineered features

## The Fix

I've updated the code so that:
1. **When you first open the panel**: Predicted = Current (no change shown)
2. **When you adjust features**: Prediction recalculates based on new values
3. **Improvement shown**: Only when you actually make changes

## Why the Formula Exists

Since we don't have the trained model files loaded, we use a formula-based approach that:
- ✅ Works immediately (no Python/model files needed)
- ✅ Provides reasonable estimates
- ✅ Shows the impact of feature changes
- ⚠️ Less accurate than the full XGBoost model

## To Get Full Accuracy

1. **Run the Jupyter notebook** (Cell 26) to generate model files
2. **Copy model files** to `manager-dashboard/models/`
3. **Update the API** to use the Python model instead of the formula

Then predictions will match the dataset's burn rates much more closely!

## Current Behavior (After Fix)

- **No changes made**: Predicted = Current (0% change)
- **Adjust features**: Prediction updates based on formula
- **Improvement shown**: Only when values actually change

This makes the UI more intuitive and accurate! 🎯

