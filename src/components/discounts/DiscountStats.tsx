import { 
  Tag, 
  CheckCircle, 
  XCircle, 
  Clock, 
  TrendingUp 
} from 'lucide-react';

interface DiscountStats {
  total: number;
  active: number;
  expired: number;
  upcoming: number;
  recentUsage: number;
}

interface DiscountStatsProps {
  stats: DiscountStats | null;
}

export default function DiscountStats({ stats }: DiscountStatsProps) {
  if (!stats) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Total Discounts</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
          <Tag className="w-8 h-8 text-blue-600" />
        </div>
      </div>
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Active</p>
            <p className="text-2xl font-bold text-green-600">{stats.active}</p>
          </div>
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
      </div>
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Expired</p>
            <p className="text-2xl font-bold text-red-600">{stats.expired}</p>
          </div>
          <XCircle className="w-8 h-8 text-red-600" />
        </div>
      </div>
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Upcoming</p>
            <p className="text-2xl font-bold text-yellow-600">{stats.upcoming}</p>
          </div>
          <Clock className="w-8 h-8 text-yellow-600" />
        </div>
      </div>
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Recent Usage</p>
            <p className="text-2xl font-bold text-purple-600">{stats.recentUsage}</p>
          </div>
          <TrendingUp className="w-8 h-8 text-purple-600" />
        </div>
      </div>
    </div>
  );
} 