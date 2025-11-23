'use client';

import { useState, useEffect } from 'react';
import EmployeeList from '@/components/EmployeeList';
import { Employee } from '@/components/EmployeeCard';

export default function Home() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Load employees from API (which loads from CSV)
    const loadEmployees = async () => {
      try {
        const response = await fetch('/api/employees');
        
        if (response.ok) {
          const data = await response.json();
          // Handle both old format (array) and new format (object with employees property)
          if (Array.isArray(data)) {
            setEmployees(data);
          } else if (data.employees) {
            setEmployees(data.employees);
            console.log(`Loaded ${data.employees.length} of ${data.total} employees`);
          } else {
            setEmployees([]);
          }
        } else {
          const errorData = await response.json();
          console.error('Error loading employees:', errorData);
          // Fallback: use sample data
          setEmployees(getSampleEmployees());
        }
      } catch (err) {
        console.error('Error loading employees:', err);
        // Fallback: use sample data
        setEmployees(getSampleEmployees());
      } finally {
        setLoading(false);
      }
    };

    loadEmployees();
  }, []);

  const getSampleEmployees = (): Employee[] => {
    // Sample employees for demonstration
    // In production, load from CSV file
    return [
      {
        employeeId: 'EMP001',
        gender: 'Male',
        companyType: 'Service',
        wfhSetup: 'No',
        designation: 3.0,
        resourceAllocation: 7.0,
        mentalFatigue: 7.5,
        burnRate: 0.72,
        dateOfJoining: '2008-01-15',
        tenureYears: 17.0,
      },
      {
        employeeId: 'EMP002',
        gender: 'Female',
        companyType: 'Product',
        wfhSetup: 'Yes',
        designation: 2.0,
        resourceAllocation: 4.0,
        mentalFatigue: 4.2,
        burnRate: 0.35,
        dateOfJoining: '2008-03-20',
        tenureYears: 16.8,
      },
      {
        employeeId: 'EMP003',
        gender: 'Male',
        companyType: 'Service',
        wfhSetup: 'Yes',
        designation: 1.0,
        resourceAllocation: 3.0,
        mentalFatigue: 3.8,
        burnRate: 0.28,
        dateOfJoining: '2008-05-10',
        tenureYears: 16.6,
      },
    ];
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading employees...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center text-red-600">
          <p className="text-xl font-bold mb-2">Error</p>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return <EmployeeList employees={employees} />;
}

