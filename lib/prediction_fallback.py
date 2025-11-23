"""
Fallback prediction using formula-based approach
Used when trained model files are not available
"""
import sys
import json

def predict_burn_rate_fallback(mental_fatigue, resource_allocation, designation, 
                              gender, company_type, wfh_setup, tenure_years=None):
    """
    Fallback prediction using formula based on correlations from analysis
    
    Based on the analysis:
    - Mental Fatigue Score: r=0.899 (strongest predictor)
    - Resource Allocation: r=0.830
    - Designation: r=0.738
    - WFH reduces burnout by ~23.6%
    """
    try:
        # Normalize inputs to 0-1 scale
        mental_fatigue_norm = mental_fatigue / 10.0
        resource_allocation_norm = (resource_allocation - 1) / 9.0  # 1-10 -> 0-1
        designation_norm = designation / 5.0  # 0-5 -> 0-1
        
        # Base formula (weighted by correlations)
        base_burn_rate = (
            0.50 * mental_fatigue_norm +      # Mental Fatigue (strongest)
            0.30 * resource_allocation_norm +  # Resource Allocation
            0.15 * designation_norm            # Designation
        )
        
        # WFH adjustment (reduces burnout by ~23.6%)
        if wfh_setup == "Yes":
            base_burn_rate *= 0.764  # Reduce by 23.6%
        
        # Gender adjustment (males show ~14.5% higher burnout)
        if gender == "Male":
            base_burn_rate *= 1.145
        
        # Company type has minimal impact, skip
        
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
            "note": "Using fallback formula (model files not found)"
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
    
    # Make prediction
    result = predict_burn_rate_fallback(
        mental_fatigue, resource_allocation, designation,
        gender, company_type, wfh_setup, tenure_years
    )
    
    # Output result as JSON
    print(json.dumps(result))

