import { NextRequest, NextResponse } from 'next/server';
import { predictBurnRate } from '@/lib/prediction-node';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    const {
      mentalFatigue,
      resourceAllocation,
      designation,
      gender,
      companyType,
      wfhSetup,
      tenureYears,
      dateOfJoining
    } = body;

    if (
      mentalFatigue === undefined ||
      resourceAllocation === undefined ||
      designation === undefined ||
      !gender ||
      !companyType ||
      !wfhSetup
    ) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Use Node.js-based prediction (no Python required)
    try {
      const result = predictBurnRate({
        mentalFatigue: parseFloat(mentalFatigue),
        resourceAllocation: parseFloat(resourceAllocation),
        designation: parseFloat(designation),
        gender: gender,
        companyType: companyType,
        wfhSetup: wfhSetup,
        tenureYears: tenureYears ? parseFloat(tenureYears) : undefined,
        dateOfJoining: dateOfJoining || undefined,
      });

      return NextResponse.json(result);
    } catch (predictionError: any) {
      console.error('Prediction error:', predictionError);
      return NextResponse.json(
        { error: 'Prediction failed', details: predictionError.message },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
