'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface CorrelationData {
  value: number;
  pValue: number;
  significance: string;
}

interface StatisticsData {
  correlations: {
    mentalFatigue: CorrelationData;
    resourceAllocation: CorrelationData;
    designation: CorrelationData;
  };
  regression: {
    r2: number;
    rmse: number;
    mae: number;
    coefficient: number;
    intercept: number;
  };
  groupStatistics: {
    byGender: {
      Male: { mean: number; count: number; std: number };
      Female: { mean: number; count: number; std: number };
    };
    byWFH: {
      Yes: { mean: number; count: number; std: number };
      No: { mean: number; count: number; std: number };
    };
  };
  sampleSize: number;
}

export default function StatisticsPage() {
  const [data, setData] = useState<StatisticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadStatistics = async () => {
      try {
        const response = await fetch('/api/statistics');
        if (!response.ok) {
          throw new Error('Failed to load statistics');
        }
        const stats = await response.json();
        setData(stats);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadStatistics();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading statistics...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center text-red-600">
          <p className="text-xl font-bold mb-2">Error</p>
          <p>{error || 'Failed to load statistics'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-4 sm:mb-6">
          <Link href="/" className="text-blue-600 hover:text-blue-800 mb-3 sm:mb-4 inline-block text-sm sm:text-base">
            ← Back to Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Statistical Analysis</h1>
          <p className="text-sm sm:text-base text-gray-600">Comprehensive statistical analysis of employee burnout data</p>
          <p className="text-xs sm:text-sm text-gray-500 mt-2">Sample Size: {data.sampleSize.toLocaleString()} employees</p>
        </div>

        {/* Correlation Analysis */}
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Correlation Analysis</h2>
          <p className="text-gray-600 mb-4">
            Pearson correlation coefficients between features and Burn Rate
          </p>
          
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <table className="min-w-full divide-y divide-gray-200 text-xs sm:text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Feature
                  </th>
                  <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Correlation (r)
                  </th>
                  <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                    P-Value
                  </th>
                  <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Significance
                  </th>
                  <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                    Interpretation
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                <tr>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 font-medium">Mental Fatigue Score</td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <span className="text-blue-600 font-bold">{data.correlations.mentalFatigue.value.toFixed(4)}</span>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 hidden sm:table-cell">{data.correlations.mentalFatigue.pValue.toFixed(6)}</td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <span className="text-red-600 font-bold">{data.correlations.mentalFatigue.significance}</span>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 hidden md:table-cell">Extremely strong positive correlation</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="px-3 sm:px-6 py-3 sm:py-4 font-medium">Resource Allocation</td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <span className="text-blue-600 font-bold">{data.correlations.resourceAllocation.value.toFixed(4)}</span>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 hidden sm:table-cell">{data.correlations.resourceAllocation.pValue.toFixed(6)}</td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <span className="text-red-600 font-bold">{data.correlations.resourceAllocation.significance}</span>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 hidden md:table-cell">Very strong positive correlation</td>
                </tr>
                <tr>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 font-medium">Designation</td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <span className="text-blue-600 font-bold">{data.correlations.designation.value.toFixed(4)}</span>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 hidden sm:table-cell">{data.correlations.designation.pValue.toFixed(6)}</td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <span className="text-red-600 font-bold">{data.correlations.designation.significance}</span>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 hidden md:table-cell">Strong positive correlation</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-4 p-4 bg-yellow-50 rounded border border-yellow-200">
            <p className="text-sm text-yellow-800">
              <strong>Significance levels:</strong> *** p &lt; 0.001, ** p &lt; 0.01, * p &lt; 0.05
            </p>
          </div>
        </div>

        {/* Simple Linear Regression */}
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Simple Linear Regression</h2>
          <p className="text-gray-600 mb-4">
            Burn Rate ~ Mental Fatigue Score
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4">
            <div className="p-3 sm:p-4 bg-blue-50 rounded">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">R² Score</p>
              <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-blue-600">{(data.regression.r2 * 100).toFixed(2)}%</p>
              <p className="text-xs text-gray-500 mt-1">Explained variance</p>
            </div>
            <div className="p-3 sm:p-4 bg-green-50 rounded">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">RMSE</p>
              <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-green-600">{data.regression.rmse.toFixed(4)}</p>
              <p className="text-xs text-gray-500 mt-1">Root Mean Squared Error</p>
            </div>
            <div className="p-3 sm:p-4 bg-purple-50 rounded">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">MAE</p>
              <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-purple-600">{data.regression.mae.toFixed(4)}</p>
              <p className="text-xs text-gray-500 mt-1">Mean Absolute Error</p>
            </div>
            <div className="p-3 sm:p-4 bg-orange-50 rounded">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">Coefficient</p>
              <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-orange-600">{data.regression.coefficient.toFixed(4)}</p>
              <p className="text-xs text-gray-500 mt-1">Slope</p>
            </div>
          </div>

          <div className="mt-4 p-4 bg-gray-50 rounded">
            <p className="text-sm font-medium mb-2">Regression Equation:</p>
            <p className="text-lg font-mono">
              Burn Rate = {data.regression.coefficient.toFixed(4)} × Mental Fatigue Score + {data.regression.intercept.toFixed(4)}
            </p>
          </div>

          <div className="mt-4 p-4 bg-blue-50 rounded border border-blue-200">
            <p className="text-sm text-blue-800">
              <strong>Interpretation:</strong> Mental Fatigue Score explains{' '}
              <strong>{(data.regression.r2 * 100).toFixed(1)}%</strong> of Burn Rate variance.
              This is a very strong predictor of employee burnout.
            </p>
          </div>
        </div>

        {/* Group Statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6">
          {/* By Gender */}
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
            <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Burn Rate by Gender</h2>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">Male</span>
                  <span className="text-2xl font-bold text-blue-600">
                    {(data.groupStatistics.byGender.Male.mean * 100).toFixed(1)}%
                  </span>
                </div>
                <p className="text-xs text-gray-600">
                  Std Dev: {(data.groupStatistics.byGender.Male.std * 100).toFixed(2)}% | 
                  Count: {data.groupStatistics.byGender.Male.count.toLocaleString()}
                </p>
              </div>
              <div className="p-4 bg-pink-50 rounded">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">Female</span>
                  <span className="text-2xl font-bold text-pink-600">
                    {(data.groupStatistics.byGender.Female.mean * 100).toFixed(1)}%
                  </span>
                </div>
                <p className="text-xs text-gray-600">
                  Std Dev: {(data.groupStatistics.byGender.Female.std * 100).toFixed(2)}% | 
                  Count: {data.groupStatistics.byGender.Female.count.toLocaleString()}
                </p>
              </div>
              <div className="mt-4 p-3 bg-yellow-50 rounded border border-yellow-200">
                <p className="text-sm text-yellow-800">
                  <strong>Difference:</strong>{' '}
                  {((data.groupStatistics.byGender.Male.mean - data.groupStatistics.byGender.Female.mean) * 100).toFixed(1)}%
                  {' '}
                  {data.groupStatistics.byGender.Male.mean > data.groupStatistics.byGender.Female.mean
                    ? 'higher in males'
                    : 'higher in females'}
                </p>
              </div>
            </div>
          </div>

          {/* By WFH Setup */}
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
            <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Burn Rate by WFH Setup</h2>
            <div className="space-y-4">
              <div className="p-4 bg-green-50 rounded">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">WFH Available (Yes)</span>
                  <span className="text-2xl font-bold text-green-600">
                    {(data.groupStatistics.byWFH.Yes.mean * 100).toFixed(1)}%
                  </span>
                </div>
                <p className="text-xs text-gray-600">
                  Std Dev: {(data.groupStatistics.byWFH.Yes.std * 100).toFixed(2)}% | 
                  Count: {data.groupStatistics.byWFH.Yes.count.toLocaleString()}
                </p>
              </div>
              <div className="p-4 bg-red-50 rounded">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">No WFH</span>
                  <span className="text-2xl font-bold text-red-600">
                    {(data.groupStatistics.byWFH.No.mean * 100).toFixed(1)}%
                  </span>
                </div>
                <p className="text-xs text-gray-600">
                  Std Dev: {(data.groupStatistics.byWFH.No.std * 100).toFixed(2)}% | 
                  Count: {data.groupStatistics.byWFH.No.count.toLocaleString()}
                </p>
              </div>
              <div className="mt-4 p-3 bg-green-50 rounded border border-green-200">
                <p className="text-sm text-green-800">
                  <strong>WFH Benefit:</strong> Reduces burnout by{' '}
                  {(((data.groupStatistics.byWFH.No.mean - data.groupStatistics.byWFH.Yes.mean) / 
                     data.groupStatistics.byWFH.No.mean) * 100).toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Key Findings</h2>
          <ul className="space-y-2 text-gray-700">
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span>
                <strong>Mental Fatigue Score</strong> is the strongest predictor (r = {data.correlations.mentalFatigue.value.toFixed(4)})
              </span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span>
                <strong>Resource Allocation</strong> shows very strong correlation (r = {data.correlations.resourceAllocation.value.toFixed(4)})
              </span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span>
                <strong>Designation</strong> (job level) correlates with burnout (r = {data.correlations.designation.value.toFixed(4)})
              </span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span>
                Mental Fatigue alone explains <strong>{(data.regression.r2 * 100).toFixed(1)}%</strong> of burnout variance
              </span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span>
                WFH setup significantly reduces burnout risk
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

