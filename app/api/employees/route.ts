import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Simple CSV parser that handles the dataset format
function parseCSV(content: string): any[] {
  const lines = content.split('\n').filter(line => line.trim());
  if (lines.length === 0) return [];
  
  // Get headers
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
  
  // Parse data rows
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
    
    // Match values to headers (handle cases where there might be fewer values)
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

export async function GET() {
  try {
    const csvPath = path.join(process.cwd(), 'data', 'train.csv');
    
    if (!fs.existsSync(csvPath)) {
      return NextResponse.json(
        { 
          error: 'Dataset not found. Please ensure train.csv is in the data folder.',
          path: csvPath,
          cwd: process.cwd()
        },
        { status: 404 }
      );
    }

    const fileContent = fs.readFileSync(csvPath, 'utf-8');
    const records = parseCSV(fileContent);

    // Process all records (or limit for performance)
    const employees = records
      .filter((record: any) => {
        // Only include records with valid Employee ID and Burn Rate
        const burnRate = parseFloat(record['Burn Rate']);
        return record['Employee ID'] && !isNaN(burnRate);
      })
      .map((record: any) => {
        const dateOfJoining = record['Date of Joining'] || '';
        let tenureYears = 17.0;
        
        if (dateOfJoining) {
          try {
            const joinDate = new Date(dateOfJoining);
            const now = new Date();
            tenureYears = (now.getTime() - joinDate.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
          } catch (e) {
            // Keep default if date parsing fails
          }
        }
        
        return {
          employeeId: record['Employee ID'] || '',
          gender: record['Gender'] || 'Unknown',
          companyType: record['Company Type'] || 'Unknown',
          wfhSetup: record['WFH Setup Available'] || 'No',
          designation: parseFloat(record['Designation']) || 0,
          resourceAllocation: parseFloat(record['Resource Allocation']) || 0,
          mentalFatigue: parseFloat(record['Mental Fatigue Score']) || 0,
          burnRate: parseFloat(record['Burn Rate']) || 0,
          dateOfJoining: dateOfJoining,
          tenureYears: tenureYears,
        };
      });
    
    // Limit to first 500 employees for performance (can be adjusted)
    const limitedEmployees = employees.slice(0, 500);

    return NextResponse.json({
      employees: limitedEmployees,
      total: employees.length,
      showing: limitedEmployees.length
    });
  } catch (error: any) {
    console.error('Error loading employees:', error);
    return NextResponse.json(
      { error: 'Failed to load employees', details: error.message },
      { status: 500 }
    );
  }
}

