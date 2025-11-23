import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Simple CSV parser
function parseCSV(content: string): any[] {
  const lines = content.split('\n').filter(line => line.trim());
  if (lines.length === 0) return [];
  
  const headerLine = lines[0];
  const headers: string[] = [];
  let currentHeader = '';
  let inQuotes = false;
  
  for (let i = 0; i < headerLine.length; i++) {
    const char = headerLine[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      headers.push(currentHeader.trim());
      currentHeader = '';
    } else {
      currentHeader += char;
    }
  }
  headers.push(currentHeader.trim());
  
  const records: any[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const values: string[] = [];
    let current = '';
    inQuotes = false;
    
    for (let j = 0; j < line.length; j++) {
      const char = line[j];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim());
    
    if (values.length > 0) {
      const record: any = {};
      headers.forEach((header, index) => {
        record[header] = values[index] || '';
      });
      records.push(record);
    }
  }
  
  return records;
}

// Calculate correlation
function correlation(x: number[], y: number[]): number {
  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
  const sumX2 = x.reduce((a, b) => a + b * b, 0);
  const sumY2 = y.reduce((a, b) => a + b * b, 0);
  
  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
  
  return denominator === 0 ? 0 : numerator / denominator;
}

// Calculate p-value for correlation (simplified)
function correlationPValue(r: number, n: number): number {
  if (n < 3) return 1;
  const t = r * Math.sqrt((n - 2) / (1 - r * r));
  // Simplified p-value calculation (for large n, t-distribution approaches normal)
  const p = 2 * (1 - normalCDF(Math.abs(t)));
  return Math.max(0, Math.min(1, p));
}

// Normal CDF approximation
function normalCDF(x: number): number {
  return 0.5 * (1 + erf(x / Math.sqrt(2)));
}

function erf(x: number): number {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;
  
  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x);
  
  const t = 1.0 / (1.0 + p * x);
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
  
  return sign * y;
}

// Simple linear regression
function linearRegression(x: number[], y: number[]) {
  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
  const sumX2 = x.reduce((a, b) => a + b * b, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  
  // Calculate R²
  const yMean = sumY / n;
  const ssRes = y.reduce((sum, yi, i) => {
    const predicted = slope * x[i] + intercept;
    return sum + Math.pow(yi - predicted, 2);
  }, 0);
  const ssTot = y.reduce((sum, yi) => sum + Math.pow(yi - yMean, 2), 0);
  const r2 = 1 - (ssRes / ssTot);
  
  // Calculate RMSE
  const rmse = Math.sqrt(ssRes / n);
  
  // Calculate MAE
  const mae = y.reduce((sum, yi, i) => {
    const predicted = slope * x[i] + intercept;
    return sum + Math.abs(yi - predicted);
  }, 0) / n;
  
  return { slope, intercept, r2, rmse, mae };
}

export async function GET() {
  try {
    const csvPath = path.join(process.cwd(), 'data', 'train.csv');
    
    if (!fs.existsSync(csvPath)) {
      return NextResponse.json(
        { error: 'Dataset not found' },
        { status: 404 }
      );
    }

    const fileContent = fs.readFileSync(csvPath, 'utf-8');
    const records = parseCSV(fileContent);

    // Filter valid records
    const validRecords = records
      .filter((r: any) => {
        const burnRate = parseFloat(r['Burn Rate']);
        const mentalFatigue = parseFloat(r['Mental Fatigue Score']);
        const resourceAlloc = parseFloat(r['Resource Allocation']);
        const designation = parseFloat(r['Designation']);
        return !isNaN(burnRate) && !isNaN(mentalFatigue) && 
               !isNaN(resourceAlloc) && !isNaN(designation) &&
               r['Mental Fatigue Score'] && r['Resource Allocation'] && r['Designation'];
      })
      .slice(0, 10000); // Limit for performance

    // Extract numeric arrays
    const burnRate = validRecords.map((r: any) => parseFloat(r['Burn Rate']));
    const mentalFatigue = validRecords.map((r: any) => parseFloat(r['Mental Fatigue Score']));
    const resourceAlloc = validRecords.map((r: any) => parseFloat(r['Resource Allocation']));
    const designation = validRecords.map((r: any) => parseFloat(r['Designation']));

    // Calculate correlations
    const corrMentalFatigue = correlation(mentalFatigue, burnRate);
    const corrResourceAlloc = correlation(resourceAlloc, burnRate);
    const corrDesignation = correlation(designation, burnRate);

    const n = burnRate.length;
    const pMentalFatigue = correlationPValue(corrMentalFatigue, n);
    const pResourceAlloc = correlationPValue(corrResourceAlloc, n);
    const pDesignation = correlationPValue(corrDesignation, n);

    // Simple linear regression: Burn Rate ~ Mental Fatigue Score
    const regression = linearRegression(mentalFatigue, burnRate);

    // Group statistics
    const byGender = {
      Male: {
        mean: 0,
        count: 0,
        std: 0,
      },
      Female: {
        mean: 0,
        count: 0,
        std: 0,
      },
    };

    const byWFH = {
      Yes: { mean: 0, count: 0, std: 0 },
      No: { mean: 0, count: 0, std: 0 },
    };

    // Calculate group statistics
    const genderGroups: { [key: string]: number[] } = { Male: [], Female: [] };
    const wfhGroups: { [key: string]: number[] } = { Yes: [], No: [] };

    validRecords.forEach((r: any) => {
      const br = parseFloat(r['Burn Rate']);
      const gender = r['Gender'];
      const wfh = r['WFH Setup Available'];
      
      if (genderGroups[gender]) genderGroups[gender].push(br);
      if (wfhGroups[wfh]) wfhGroups[wfh].push(br);
    });

    Object.keys(genderGroups).forEach(gender => {
      const values = genderGroups[gender];
      if (values.length > 0) {
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
        byGender[gender as keyof typeof byGender] = {
          mean,
          count: values.length,
          std: Math.sqrt(variance),
        };
      }
    });

    Object.keys(wfhGroups).forEach(wfh => {
      const values = wfhGroups[wfh];
      if (values.length > 0) {
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
        byWFH[wfh as keyof typeof byWFH] = {
          mean,
          count: values.length,
          std: Math.sqrt(variance),
        };
      }
    });

    return NextResponse.json({
      correlations: {
        mentalFatigue: {
          value: corrMentalFatigue,
          pValue: pMentalFatigue,
          significance: pMentalFatigue < 0.001 ? '***' : pMentalFatigue < 0.01 ? '**' : pMentalFatigue < 0.05 ? '*' : '',
        },
        resourceAllocation: {
          value: corrResourceAlloc,
          pValue: pResourceAlloc,
          significance: pResourceAlloc < 0.001 ? '***' : pResourceAlloc < 0.01 ? '**' : pResourceAlloc < 0.05 ? '*' : '',
        },
        designation: {
          value: corrDesignation,
          pValue: pDesignation,
          significance: pDesignation < 0.001 ? '***' : pDesignation < 0.01 ? '**' : pDesignation < 0.05 ? '*' : '',
        },
      },
      regression: {
        r2: regression.r2,
        rmse: regression.rmse,
        mae: regression.mae,
        coefficient: regression.slope,
        intercept: regression.intercept,
      },
      groupStatistics: {
        byGender,
        byWFH,
      },
      sampleSize: n,
    });
  } catch (error: any) {
    console.error('Error calculating statistics:', error);
    return NextResponse.json(
      { error: 'Failed to calculate statistics', details: error.message },
      { status: 500 }
    );
  }
}

