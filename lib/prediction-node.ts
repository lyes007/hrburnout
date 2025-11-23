/**
 * Node.js-based prediction (fallback when Python is not available)
 * Uses formula based on correlation analysis
 */

export interface PredictionInput {
  mentalFatigue: number;
  resourceAllocation: number;
  designation: number;
  gender: string;
  companyType: string;
  wfhSetup: string;
  tenureYears?: number;
  dateOfJoining?: string;
}

export interface PredictionOutput {
  burnRate: number;
  riskLevel: 'Low' | 'Moderate' | 'High';
  note?: string;
}

export function predictBurnRate(input: PredictionInput): PredictionOutput {
  try {
    const {
      mentalFatigue,
      resourceAllocation,
      designation,
      gender,
      wfhSetup,
    } = input;

    // Normalize inputs to 0-1 scale
    const mentalFatigueNorm = Math.max(0, Math.min(1, mentalFatigue / 10.0));
    const resourceAllocationNorm = Math.max(0, Math.min(1, (resourceAllocation - 1) / 9.0)); // 1-10 -> 0-1
    const designationNorm = Math.max(0, Math.min(1, designation / 5.0)); // 0-5 -> 0-1

    // Base formula (weighted by correlations from analysis)
    // Mental Fatigue: r=0.899 (strongest predictor) - 50% weight
    // Resource Allocation: r=0.830 - 30% weight
    // Designation: r=0.738 - 15% weight
    let baseBurnRate = (
      0.50 * mentalFatigueNorm +      // Mental Fatigue (strongest)
      0.30 * resourceAllocationNorm +  // Resource Allocation
      0.15 * designationNorm           // Designation
    );

    // WFH adjustment (reduces burnout by ~23.6%)
    if (wfhSetup === 'Yes') {
      baseBurnRate *= 0.764;
    }

    // Gender adjustment (males show ~14.5% higher burnout)
    if (gender === 'Male') {
      baseBurnRate *= 1.145;
    }

    // Ensure result is in [0, 1] range
    const burnRate = Math.max(0.0, Math.min(1.0, baseBurnRate));

    // Determine risk level
    let riskLevel: 'Low' | 'Moderate' | 'High';
    if (burnRate < 0.33) {
      riskLevel = 'Low';
    } else if (burnRate < 0.7) {
      riskLevel = 'Moderate';
    } else {
      riskLevel = 'High';
    }

    return {
      burnRate: parseFloat(burnRate.toFixed(4)),
      riskLevel,
      note: 'Using formula-based prediction (Python model not available)',
    };
  } catch (error: any) {
    throw new Error(`Prediction failed: ${error.message}`);
  }
}

