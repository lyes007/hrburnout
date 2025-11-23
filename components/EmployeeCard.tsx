'use client';

import RiskBadge from './RiskBadge';

export interface Employee {
  employeeId: string;
  gender: string;
  companyType: string;
  wfhSetup: string;
  designation: number;
  resourceAllocation: number;
  mentalFatigue: number;
  burnRate: number;
  dateOfJoining?: string;
  tenureYears?: number;
}

interface EmployeeCardProps {
  employee: Employee;
  onClick: () => void;
}

export default function EmployeeCard({ employee, onClick }: EmployeeCardProps) {
  const getRiskColor = (rate: number) => {
    if (rate < 0.33) return 'border-green-500 bg-green-50';
    if (rate < 0.7) return 'border-yellow-500 bg-yellow-50';
    return 'border-red-500 bg-red-50';
  };

  return (
    <div
      className={`p-3 sm:p-4 rounded-lg border-2 cursor-pointer transition-all hover:shadow-lg ${getRiskColor(employee.burnRate)}`}
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-2 gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-base sm:text-lg truncate">{employee.employeeId}</h3>
          <p className="text-xs sm:text-sm text-gray-600">
            {employee.gender} • {employee.companyType}
          </p>
        </div>
        <RiskBadge burnRate={employee.burnRate} size="sm" />
      </div>
      
      <div className="mt-3 space-y-1 text-xs sm:text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Burn Rate:</span>
          <span className="font-semibold">{(employee.burnRate * 100).toFixed(1)}%</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Mental Fatigue:</span>
          <span>{employee.mentalFatigue.toFixed(1)}/10</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Resource Allocation:</span>
          <span>{employee.resourceAllocation.toFixed(1)}/10</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Designation:</span>
          <span>{employee.designation}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">WFH:</span>
          <span>{employee.wfhSetup}</span>
        </div>
      </div>
    </div>
  );
}

