'use client';

import { TrendingUp, TrendingDown, Loader2 } from 'lucide-react';

interface FCMStatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?: string;
  trend?: 'up' | 'down';
  icon?: React.ReactNode;
  loading?: boolean;
}

export default function FCMStatsCard({
  title,
  value,
  subtitle,
  change,
  trend,
  icon,
  loading = false,
}: FCMStatsCardProps) {
  return (
    <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            {loading ? (
              <div className="flex items-center mt-2">
                <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
              </div>
            ) : (
              <>
                <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
                {subtitle && (
                  <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
                )}
                {change && (
                  <div className="flex items-center mt-2">
                    {trend === 'up' ? (
                      <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                    ) : trend === 'down' ? (
                      <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                    ) : null}
                    <span
                      className={`text-sm font-medium ${
                        trend === 'up'
                          ? 'text-green-600'
                          : trend === 'down'
                          ? 'text-red-600'
                          : 'text-gray-600'
                      }`}
                    >
                      {change}
                    </span>
                    <span className="text-xs text-gray-500 ml-1">vs last period</span>
                  </div>
                )}
              </>
            )}
          </div>
          {icon && (
            <div className="flex-shrink-0 ml-4">
              <div className="p-3 bg-gray-50 rounded-full">{icon}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

