'use client';

import { TrendingUp, TrendingDown, DollarSign, Clock } from 'lucide-react';
import { formatINR, centsToINR } from '../../types/payout';

interface PayoutStats {
  totalPayouts: number;
  pendingRequests: number;
  completedPayouts: number;
  totalAmount: number;
  monthlyGrowth: number;
  averageProcessingTime: number;
}

interface PayoutStatisticsProps {
  stats: PayoutStats;
}

export default function PayoutStatistics({ stats }: PayoutStatisticsProps) {
  // Mock data for chart - in real app, this would come from API
  const monthlyData = [
    { month: 'Jan', amount: 1200000, count: 45 },
    { month: 'Feb', amount: 1350000, count: 52 },
    { month: 'Mar', amount: 1100000, count: 38 },
    { month: 'Apr', amount: 1450000, count: 58 },
    { month: 'May', amount: 1600000, count: 62 },
    { month: 'Jun', amount: 1800000, count: 68 },
    { month: 'Jul', amount: 1700000, count: 65 },
    { month: 'Aug', amount: 1900000, count: 72 },
    { month: 'Sep', amount: 2100000, count: 78 },
    { month: 'Oct', amount: 1950000, count: 74 },
    { month: 'Nov', amount: 2200000, count: 82 },
    { month: 'Dec', amount: 2456789, count: 156 },
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getGrowthIcon = (growth: number) => {
    return growth >= 0 ? (
      <TrendingUp className="h-4 w-4 text-green-500" />
    ) : (
      <TrendingDown className="h-4 w-4 text-red-500" />
    );
  };

  const getGrowthColor = (growth: number) => {
    return growth >= 0 ? 'text-green-600' : 'text-red-600';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Monthly Trends */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Monthly Payout Trends</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Total Amount</span>
            <span className="text-sm font-medium text-gray-900">
              {formatINR(centsToINR(stats.totalAmount))}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Total Payouts</span>
            <span className="text-sm font-medium text-gray-900">
              {stats.totalPayouts.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Monthly Growth</span>
            <div className="flex items-center">
              {getGrowthIcon(stats.monthlyGrowth)}
              <span className={`ml-1 text-sm font-medium ${getGrowthColor(stats.monthlyGrowth)}`}>
                {stats.monthlyGrowth >= 0 ? '+' : ''}{stats.monthlyGrowth}%
              </span>
            </div>
          </div>
        </div>
        
        {/* Simple bar chart */}
        <div className="mt-6">
          <div className="flex items-end justify-between h-32 space-x-1">
            {monthlyData.slice(-6).map((data, index) => (
              <div key={index} className="flex flex-col items-center flex-1">
                <div 
                  className="w-full bg-blue-500 rounded-t"
                  style={{ 
                    height: `${(data.amount / 2500000) * 100}%`,
                    minHeight: '4px'
                  }}
                />
                <span className="text-xs text-gray-500 mt-1">{data.month}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Processing Metrics */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Processing Metrics</h3>
        <div className="space-y-6">
          {/* Pending Requests */}
          <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-yellow-500 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-900">Pending Requests</p>
                <p className="text-sm text-gray-500">Requires attention</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-yellow-600">{stats.pendingRequests}</p>
            </div>
          </div>

          {/* Completed Payouts */}
          <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-green-500 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-900">Completed Payouts</p>
                <p className="text-sm text-gray-500">This month</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-green-600">{stats.completedPayouts}</p>
            </div>
          </div>

          {/* Average Processing Time */}
          <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-blue-500 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-900">Avg Processing Time</p>
                <p className="text-sm text-gray-500">Days to process</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-blue-600">{stats.averageProcessingTime}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 