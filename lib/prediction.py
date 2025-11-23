"""
Prediction utility for burn rate calculation
"""
import sys
import json
import pandas as pd
import numpy as np
import joblib
import os
from datetime import datetime

# Get the directory of this script
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(SCRIPT_DIR)

# Model paths
MODEL_PATH = os.path.join(PROJECT_ROOT, 'models', 'best_burnout_model.pkl')
GENDER_ENCODER_PATH = os.path.join(PROJECT_ROOT, 'models', 'label_encoder_gender.pkl')
COMPANY_ENCODER_PATH = os.path.join(PROJECT_ROOT, 'models', 'label_encoder_company.pkl')
FEATURE_COLS_PATH = os.path.join(PROJECT_ROOT, 'models', 'feature_columns.json')

def load_model():
    """Load the trained model and encoders"""
    try:
        # Check if model files exist
        if not os.path.exists(MODEL_PATH):
            print(f"Model file not found: {MODEL_PATH}", file=sys.stderr)
            return None, None, None, None
        
        model = joblib.load(MODEL_PATH)
        gender_encoder = joblib.load(GENDER_ENCODER_PATH)
        company_encoder = joblib.load(COMPANY_ENCODER_PATH)
        
        with open(FEATURE_COLS_PATH, 'r') as f:
            feature_cols = json.load(f)
        
        return model, gender_encoder, company_encoder, feature_cols
    except Exception as e:
        print(f"Error loading model: {e}", file=sys.stderr)
        return None, None, None, None

def predict_burn_rate(mental_fatigue, resource_allocation, designation, 
                      gender, company_type, wfh_setup, tenure_years=None, 
                      date_of_joining=None):
    """
    Predict burn rate for given features
    
    Args:
        mental_fatigue: float (0-10)
        resource_allocation: float (1-10)
        designation: float (0-5)
        gender: str ("Male" or "Female")
        company_type: str ("Service" or "Product")
        wfh_setup: str ("Yes" or "No")
        tenure_years: float (optional, calculated if not provided)
        date_of_joining: str (optional, used to calculate tenure)
    
    Returns:
        dict with burn_rate and risk_level
    """
    model, gender_encoder, company_encoder, feature_cols = load_model()
    
    if model is None:
        # Fallback to formula-based prediction
        # Use simple formula based on correlations
        try:
            # Normalize inputs to 0-1 scale
            mental_fatigue_norm = mental_fatigue / 10.0
            resource_allocation_norm = (resource_allocation - 1) / 9.0  # 1-10 -> 0-1
            designation_norm = designation / 5.0  # 0-5 -> 0-1
            
            # Base formula (weighted by correlations from analysis)
            base_burn_rate = (
                0.50 * mental_fatigue_norm +      # Mental Fatigue (r=0.899, strongest)
                0.30 * resource_allocation_norm +  # Resource Allocation (r=0.830)
                0.15 * designation_norm            # Designation (r=0.738)
            )
            
            # WFH adjustment (reduces burnout by ~23.6%)
            if wfh_setup == "Yes":
                base_burn_rate *= 0.764
            
            # Gender adjustment (males show ~14.5% higher burnout)
            if gender == "Male":
                base_burn_rate *= 1.145
            
            # Ensure result is in [0, 1] range
            burn_rate = max(0.0, min(1.0, base_burn_rate))
            
            # Determine risk level
            if burn_rate < 0.33:
                risk_level = "Low"
            elif burn_rate < 0.7:
                risk_level = "Moderate"
            else:
                risk_level = "High"
            
            return {
                "burnRate": float(burn_rate),
                "riskLevel": risk_level,
                "note": "Using fallback formula (model files not found. Run Jupyter notebook to generate models.)"
            }
        except Exception as e:
            return {"error": f"Fallback prediction failed: {str(e)}"}
    
    try:
        # Calculate tenure if not provided
        if tenure_years is None:
            if date_of_joining:
                join_date = pd.to_datetime(date_of_joining)
                tenure_years = (pd.Timestamp.now() - join_date).days / 365.25
            else:
                tenure_years = 17.0  # Default based on dataset
        
        # Encode categorical variables
        gender_encoded = gender_encoder.transform([gender])[0]
        company_encoded = company_encoder.transform([company_type])[0]
        wfh_encoded = 1 if wfh_setup == "Yes" else 0
        
        # Create interaction features
        fatigue_x_allocation = mental_fatigue * resource_allocation
        designation_x_allocation = designation * resource_allocation
        workload_index = resource_allocation / (designation + 1)
        
        # Create feature vector in the same order as training
        features = {
            'Designation': designation,
            'Resource Allocation': resource_allocation,
            'Mental Fatigue Score': mental_fatigue,
            'Tenure_Years': tenure_years,
            'Fatigue_x_Allocation': fatigue_x_allocation,
            'Designation_x_Allocation': designation_x_allocation,
            'Workload_Index': workload_index,
            'Gender_encoded': gender_encoded,
            'Company_Type_encoded': company_encoded,
            'WFH_encoded': wfh_encoded
        }
        
        # Create DataFrame with features in correct order
        feature_vector = pd.DataFrame([features])[feature_cols]
        
        # Make prediction
        burn_rate = model.predict(feature_vector)[0]
        burn_rate = max(0.0, min(1.0, burn_rate))  # Clip to [0, 1]
        
        # Determine risk level
        if burn_rate < 0.33:
            risk_level = "Low"
        elif burn_rate < 0.7:
            risk_level = "Moderate"
        else:
            risk_level = "High"
        
        return {
            "burnRate": float(burn_rate),
            "riskLevel": risk_level
        }
    
    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    # Read input from stdin
    input_data = json.loads(sys.stdin.read())
    
    # Extract parameters
    mental_fatigue = input_data.get("mentalFatigue", 5.0)
    resource_allocation = input_data.get("resourceAllocation", 5.0)
    designation = input_data.get("designation", 2.0)
    gender = input_data.get("gender", "Male")
    company_type = input_data.get("companyType", "Service")
    wfh_setup = input_data.get("wfhSetup", "Yes")
    tenure_years = input_data.get("tenureYears")
    date_of_joining = input_data.get("dateOfJoining")
    
    # Make prediction
    result = predict_burn_rate(
        mental_fatigue, resource_allocation, designation,
        gender, company_type, wfh_setup, tenure_years, date_of_joining
    )
    
    # Output result as JSON
    print(json.dumps(result))

