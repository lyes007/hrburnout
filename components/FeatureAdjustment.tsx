'use client';

import { useState, useEffect } from 'react';
import RiskBadge from './RiskBadge';
import { Employee } from './EmployeeCard';

interface FeatureAdjustmentProps {
  employee: Employee | null;
  onClose: () => void;
  onSave: (updatedEmployee: Employee) => void;
}

export default function FeatureAdjustment({
  employee,
  onClose,
  onSave,
}: FeatureAdjustmentProps) {
  const [formData, setFormData] = useState({
    mentalFatigue: 5.0,
    resourceAllocation: 5.0,
    designation: 2.0,
    wfhSetup: 'Yes',
  });
  const [predictedBurnRate, setPredictedBurnRate] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (employee) {
      setFormData({
        mentalFatigue: employee.mentalFatigue,
        resourceAllocation: employee.resourceAllocation,
        designation: employee.designation,
        wfhSetup: employee.wfhSetup,
      });
      // Initially set predicted to current (no changes made yet)
      setPredictedBurnRate(employee.burnRate);
    }
  }, [employee]);

  const predictBurnRate = async () => {
    if (!employee) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mentalFatigue: formData.mentalFatigue,
          resourceAllocation: formData.resourceAllocation,
          designation: formData.designation,
          gender: employee.gender,
          companyType: employee.companyType,
          wfhSetup: formData.wfhSetup,
          tenureYears: employee.tenureYears,
          dateOfJoining: employee.dateOfJoining,
        }),
      });

      if (!response.ok) {
        throw new Error('Prediction failed');
      }

      const result = await response.json();
      setPredictedBurnRate(result.burnRate);
    } catch (err: any) {
      setError(err.message || 'Failed to predict burn rate');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (employee) {
      // Check if form data has changed from employee's original values
      const hasChanged = 
        formData.mentalFatigue !== employee.mentalFatigue ||
        formData.resourceAllocation !== employee.resourceAllocation ||
        formData.designation !== employee.designation ||
        formData.wfhSetup !== employee.wfhSetup;
      
      if (hasChanged) {
        // Only predict if values have changed
        const timeoutId = setTimeout(() => {
          predictBurnRate();
        }, 500); // Debounce

        return () => clearTimeout(timeoutId);
      } else {
        // If no changes, keep predicted = current
        setPredictedBurnRate(employee.burnRate);
      }
    }
  }, [formData, employee]);

  const handleSave = () => {
    if (!employee || predictedBurnRate === null) return;

    const updatedEmployee: Employee = {
      ...employee,
      mentalFatigue: formData.mentalFatigue,
      resourceAllocation: formData.resourceAllocation,
      designation: formData.designation,
      wfhSetup: formData.wfhSetup,
      burnRate: predictedBurnRate,
    };

    onSave(updatedEmployee);
    onClose();
  };

  if (!employee) return null;

  const improvement = predictedBurnRate !== null
    ? ((employee.burnRate - predictedBurnRate) / employee.burnRate) * 100
    : 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
        <div className="p-4 sm:p-6">
          <div className="flex justify-between items-center mb-4 sm:mb-6 gap-2">
            <h2 className="text-lg sm:text-2xl font-bold truncate">Adjust Features - {employee.employeeId}</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl sm:text-3xl flex-shrink-0"
            >
              ×
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
            <div className="p-3 sm:p-4 bg-gray-50 rounded">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">Current Burn Rate</p>
              <p className="text-xl sm:text-2xl font-bold">{(employee.burnRate * 100).toFixed(1)}%</p>
              <RiskBadge burnRate={employee.burnRate} size="sm" />
            </div>
            <div className="p-3 sm:p-4 bg-blue-50 rounded">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">Predicted Burn Rate</p>
              {loading ? (
                <p className="text-xl sm:text-2xl font-bold">Calculating...</p>
              ) : predictedBurnRate !== null ? (
                <>
                  <p className="text-xl sm:text-2xl font-bold">{(predictedBurnRate * 100).toFixed(1)}%</p>
                  <RiskBadge burnRate={predictedBurnRate} size="sm" />
                  {improvement > 0 && (
                    <p className="text-sm text-green-600 mt-1">
                      ↓ {improvement.toFixed(1)}% improvement
                    </p>
                  )}
                  {improvement < 0 && (
                    <p className="text-sm text-red-600 mt-1">
                      ↑ {Math.abs(improvement).toFixed(1)}% increase
                    </p>
                  )}
                  {Math.abs(improvement) < 0.1 && (
                    <p className="text-sm text-gray-500 mt-1">
                      No significant change
                    </p>
                  )}
                </>
              ) : (
                <p className="text-sm text-gray-500">Adjust features to see prediction</p>
              )}
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700">
              {error}
            </div>
          )}

          <div className="space-y-3 sm:space-y-4">
            <div>
              <label className="block text-xs sm:text-sm font-medium mb-1 sm:mb-2">
                Mental Fatigue Score: {formData.mentalFatigue.toFixed(1)}/10
              </label>
              <input
                type="range"
                min="0"
                max="10"
                step="0.1"
                value={formData.mentalFatigue}
                onChange={(e) =>
                  setFormData({ ...formData, mentalFatigue: parseFloat(e.target.value) })
                }
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0 (Not Fatigued)</span>
                <span>10 (Extremely Fatigued)</span>
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium mb-1 sm:mb-2">
                Resource Allocation: {formData.resourceAllocation.toFixed(1)}/10
              </label>
              <input
                type="range"
                min="1"
                max="10"
                step="0.1"
                value={formData.resourceAllocation}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    resourceAllocation: parseFloat(e.target.value),
                  })
                }
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>1 (Light Workload)</span>
                <span>10 (Heavy Workload)</span>
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium mb-1 sm:mb-2">
                Designation: {formData.designation}
              </label>
              <input
                type="range"
                min="0"
                max="5"
                step="0.5"
                value={formData.designation}
                onChange={(e) =>
                  setFormData({ ...formData, designation: parseFloat(e.target.value) })
                }
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0 (Entry Level)</span>
                <span>5 (Senior Level)</span>
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium mb-1 sm:mb-2">WFH Setup Available</label>
              <select
                value={formData.wfhSetup}
                onChange={(e) => setFormData({ ...formData, wfhSetup: e.target.value })}
                className="w-full p-2 text-sm sm:text-base border rounded"
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>
          </div>

          <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row gap-2 sm:gap-3">
            <button
              onClick={handleSave}
              disabled={loading || predictedBurnRate === null}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Apply Changes
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

