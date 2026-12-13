'use client';

import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Eye, MousePointer, TrendingUp, Calendar, Filter } from 'lucide-react';
import { apiRequest, API_CONFIG } from '../../config/api';

interface AnalyticsData {
  summary: {
    totalBanners: number;
    totalCarousels: number;
    totalViews: number;
    totalClicks: number;
    totalConversions: number;
    ctr: number;
    conversionRate: number;
  };
  topPerformers: {
    banners: Array<{
      id: string;
      title: string;
      type: string;
      views: number;
      clicks: number;
      ctr: number;
    }>;
    carousels: Array<{
      id: string;
      title: string;
      type: string;
      views: number;
      clicks: number;
      ctr: number;
    }>;
  };
  pageTypePerformance: Array<{
    pageType: string;
    views: number;
    clicks: number;
    count: number;
    ctr: number;
  }>;
  dailyStats: Array<{
    date: string;
    banners: number;
    carousels: number;
    totalViews: number;
    totalClicks: number;
  }>;
  dateRange: {
    start: string;
    end: string;
    range: string;
  };
}

interface AnalyticsDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AnalyticsDashboard({ isOpen, onClose }: AnalyticsDashboardProps) {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState('7d');
  const [filter, setFilter] = useState('all');

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  useEffect(() => {
    if (isOpen) {
      fetchAnalytics();
    }
  }, [isOpen, dateRange, filter]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await apiRequest(`${API_CONFIG.ENDPOINTS.RETAIL.ADVERTISING.ANALYTICS}?dateRange=${dateRange}&filter=${filter}`);
      setAnalyticsData(response.data as AnalyticsData);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose}></div>

      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-7xl max-h-[95vh] overflow-y-auto m-4">
          <div className="bg-white px-6 pt-6 pb-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900">
                Advertising Analytics Dashboard
              </h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Filters */}
            <div className="flex gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                  <option value="90d">Last 90 Days</option>
                  <option value="1y">Last Year</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Filter</label>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Content</option>
                  <option value="banners">Banners Only</option>
                  <option value="carousels">Carousels Only</option>
                  <option value="active">Active Only</option>
                </select>
              </div>
            </div>

            {analyticsData && (
              <>
                {/* Key Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                  <div className="bg-blue-50 p-6 rounded-lg">
                    <div className="flex items-center">
                      <Eye className="h-8 w-8 text-blue-600" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-blue-600">Total Views</p>
                        <p className="text-2xl font-bold text-blue-900">{analyticsData.summary.totalViews.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-green-50 p-6 rounded-lg">
                    <div className="flex items-center">
                      <MousePointer className="h-8 w-8 text-green-600" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-green-600">Total Clicks</p>
                        <p className="text-2xl font-bold text-green-900">{analyticsData.summary.totalClicks.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-purple-50 p-6 rounded-lg">
                    <div className="flex items-center">
                      <TrendingUp className="h-8 w-8 text-purple-600" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-purple-600">Click Rate</p>
                        <p className="text-2xl font-bold text-purple-900">{analyticsData.summary.ctr.toFixed(2)}%</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-indigo-50 p-6 rounded-lg">
                    <div className="flex items-center">
                      <svg className="h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-indigo-600">Total Banners</p>
                        <p className="text-2xl font-bold text-indigo-900">{analyticsData.summary.totalBanners}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-orange-50 p-6 rounded-lg">
                    <div className="flex items-center">
                      <svg className="h-8 w-8 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-orange-600">Total Carousels</p>
                        <p className="text-2xl font-bold text-orange-900">{analyticsData.summary.totalCarousels}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                  {/* Daily Performance Chart */}
                  <div className="bg-white p-6 rounded-lg border">
                    <h4 className="text-lg font-semibold mb-4">Daily Performance</h4>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={analyticsData.dailyStats}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="totalViews" stroke="#0088FE" strokeWidth={2} />
                        <Line type="monotone" dataKey="totalClicks" stroke="#00C49F" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Platform Performance */}
                  <div className="bg-white p-6 rounded-lg border">
                    <h4 className="text-lg font-semibold mb-4">Platform Performance</h4>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={analyticsData.pageTypePerformance}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="pageType" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="views" fill="#0088FE" />
                        <Bar dataKey="clicks" fill="#00C49F" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Content Type Performance */}
                <div className="bg-white p-6 rounded-lg border mb-8">
                  <h4 className="text-lg font-semibold mb-4">Content Type Performance</h4>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={analyticsData.pageTypePerformance}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="pageType" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="views" fill="#0088FE" />
                      <Bar dataKey="clicks" fill="#00C49F" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Top Performing Content */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Top Banners */}
                  <div className="bg-white p-6 rounded-lg border">
                    <h4 className="text-lg font-semibold mb-4">Top Performing Banners</h4>
                    <div className="space-y-3">
                      {analyticsData.topPerformers.banners.map((banner, index) => (
                        <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                          <div>
                            <p className="font-medium text-gray-900">{banner.title}</p>
                            <p className="text-sm text-gray-500">{banner.views.toLocaleString()} views</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-green-600">{banner.clicks.toLocaleString()} clicks</p>
                            <p className="text-sm text-gray-500">{banner.ctr.toFixed(2)}% CTR</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Top Carousels */}
                  <div className="bg-white p-6 rounded-lg border">
                    <h4 className="text-lg font-semibold mb-4">Top Performing Carousels</h4>
                    <div className="space-y-3">
                      {analyticsData.topPerformers.carousels.map((carousel, index) => (
                        <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                          <div>
                            <p className="font-medium text-gray-900">{carousel.title}</p>
                            <p className="text-sm text-gray-500">{carousel.views.toLocaleString()} views</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-green-600">{carousel.clicks.toLocaleString()} clicks</p>
                            <p className="text-sm text-gray-500">{carousel.ctr.toFixed(2)}% CTR</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="bg-gray-50 px-6 py-3 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              onClick={onClose}
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
            >
              Close
            </button>
          </div>
        </div>
      </div>

  );
} 