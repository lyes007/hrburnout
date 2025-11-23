'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import EmployeeCard, { Employee } from './EmployeeCard';
import FeatureAdjustment from './FeatureAdjustment';

interface EmployeeListProps {
  employees: Employee[];
}

export default function EmployeeList({ employees }: EmployeeListProps) {
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [employeesList, setEmployeesList] = useState<Employee[]>(employees);
  const [filter, setFilter] = useState<'all' | 'low' | 'moderate' | 'high'>('all');
  const [sortBy, setSortBy] = useState<'burnRate' | 'mentalFatigue' | 'resourceAllocation'>('burnRate');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredAndSortedEmployees = useMemo(() => {
    let filtered = employeesList;

    // Filter by risk level
    if (filter !== 'all') {
      filtered = filtered.filter((emp) => {
        if (filter === 'low') return emp.burnRate < 0.33;
        if (filter === 'moderate') return emp.burnRate >= 0.33 && emp.burnRate < 0.7;
        if (filter === 'high') return emp.burnRate >= 0.7;
        return true;
      });
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter((emp) =>
        emp.employeeId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort
    filtered = [...filtered].sort((a, b) => {
      if (sortBy === 'burnRate') return b.burnRate - a.burnRate;
      if (sortBy === 'mentalFatigue') return b.mentalFatigue - a.mentalFatigue;
      if (sortBy === 'resourceAllocation') return b.resourceAllocation - a.resourceAllocation;
      return 0;
    });

    return filtered;
  }, [employeesList, filter, sortBy, searchTerm]);

  const handleSave = (updatedEmployee: Employee) => {
    setEmployeesList((prev) =>
      prev.map((emp) =>
        emp.employeeId === updatedEmployee.employeeId ? updatedEmployee : emp
      )
    );
  };

  const stats = useMemo(() => {
    const total = employeesList.length;
    const low = employeesList.filter((e) => e.burnRate < 0.33).length;
    const moderate = employeesList.filter((e) => e.burnRate >= 0.33 && e.burnRate < 0.7).length;
    const high = employeesList.filter((e) => e.burnRate >= 0.7).length;
    const avgBurnRate = employeesList.reduce((sum, e) => sum + e.burnRate, 0) / total;

    return { total, low, moderate, high, avgBurnRate };
  }, [employeesList]);

  return (
    <div className="p-3 sm:p-4 md:p-6">
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">Employee Burnout Dashboard</h1>
            <p className="text-sm sm:text-base text-gray-600">Monitor and manage employee burnout rates</p>
          </div>
          <Link
            href="/statistics"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm sm:text-base text-center sm:text-left whitespace-nowrap"
          >
            View Statistics
          </Link>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-6">
        <div className="bg-white p-3 sm:p-4 rounded-lg shadow">
          <p className="text-xs sm:text-sm text-gray-600">Total Employees</p>
          <p className="text-xl sm:text-2xl font-bold">{stats.total}</p>
        </div>
        <div className="bg-green-50 p-3 sm:p-4 rounded-lg shadow border-2 border-green-500">
          <p className="text-xs sm:text-sm text-gray-600">Low Risk</p>
          <p className="text-xl sm:text-2xl font-bold text-green-700">{stats.low}</p>
        </div>
        <div className="bg-yellow-50 p-3 sm:p-4 rounded-lg shadow border-2 border-yellow-500">
          <p className="text-xs sm:text-sm text-gray-600">Moderate Risk</p>
          <p className="text-xl sm:text-2xl font-bold text-yellow-700">{stats.moderate}</p>
        </div>
        <div className="bg-red-50 p-3 sm:p-4 rounded-lg shadow border-2 border-red-500">
          <p className="text-xs sm:text-sm text-gray-600">High Risk</p>
          <p className="text-xl sm:text-2xl font-bold text-red-700">{stats.high}</p>
        </div>
        <div className="bg-blue-50 p-3 sm:p-4 rounded-lg shadow border-2 border-blue-500 col-span-2 sm:col-span-1">
          <p className="text-xs sm:text-sm text-gray-600">Avg Burn Rate</p>
          <p className="text-xl sm:text-2xl font-bold text-blue-700">{(stats.avgBurnRate * 100).toFixed(1)}%</p>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white p-3 sm:p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium mb-1 sm:mb-2">Search Employee ID</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search..."
              className="w-full p-2 text-sm sm:text-base border rounded"
            />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium mb-1 sm:mb-2">Filter by Risk Level</label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="w-full p-2 text-sm sm:text-base border rounded"
            >
              <option value="all">All</option>
              <option value="low">Low Risk</option>
              <option value="moderate">Moderate Risk</option>
              <option value="high">High Risk</option>
            </select>
          </div>
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-xs sm:text-sm font-medium mb-1 sm:mb-2">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full p-2 text-sm sm:text-base border rounded"
            >
              <option value="burnRate">Burn Rate</option>
              <option value="mentalFatigue">Mental Fatigue</option>
              <option value="resourceAllocation">Resource Allocation</option>
            </select>
          </div>
        </div>
      </div>

      {/* Employee Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {filteredAndSortedEmployees.map((employee) => (
          <EmployeeCard
            key={employee.employeeId}
            employee={employee}
            onClick={() => setSelectedEmployee(employee)}
          />
        ))}
      </div>

      {filteredAndSortedEmployees.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <p>No employees found matching your criteria.</p>
        </div>
      )}

      {/* Feature Adjustment Modal */}
      <FeatureAdjustment
        employee={selectedEmployee}
        onClose={() => setSelectedEmployee(null)}
        onSave={handleSave}
      />
    </div>
  );
}

