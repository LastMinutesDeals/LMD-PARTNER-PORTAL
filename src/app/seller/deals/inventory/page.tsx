'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { 
  Search, 
  Filter, 
  TrendingUp, 
  TrendingDown, 
  Package, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Calendar,
  DollarSign,
  Users,
  BarChart3
} from 'lucide-react';
import { format } from 'date-fns';

interface DealInventoryItem {
  variant_id: string;
  sku: string;
  product_name: string;
  vendor_store_id: string;
  deal_title: string;
  deal_type: string;
  deal_start_date: string;
  deal_end_date: string;
  deal_quantity_total: number;
  deal_quantity_sold: number;
  deal_quantity_remaining: number;
  deal_sold_percentage: number;
  is_deal_active: boolean;
  is_deal_expired: boolean;
  is_deal_sold_out: boolean;
  base_price: number;
  sale_price: number;
  discount_percentage: number;
  stock_quantity: number;
  available_quantity: number;
  status: string;
  created_at: string;
  updated_at: string;
}

interface DealInventoryData {
  total_deals: number;
  active_deals: number;
  expired_deals: number;
  sold_out_deals: number;
  deals: DealInventoryItem[];
}

export default function DealInventoryPage() {
  const [inventoryData, setInventoryData] = useState<DealInventoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dealTypeFilter, setDealTypeFilter] = useState<string>('all');

  useEffect(() => {
    fetchDealInventory();
  }, []);

  const fetchDealInventory = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/deals/inventory', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch deal inventory');
      }

      const data = await response.json();
      setInventoryData(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (deal: DealInventoryItem) => {
    if (deal.is_deal_sold_out) {
      return <Badge variant="destructive">Sold Out</Badge>;
    }
    if (deal.is_deal_expired) {
      return <Badge variant="secondary">Expired</Badge>;
    }
    if (deal.is_deal_active) {
      return <Badge variant="default" className="bg-green-500">Active</Badge>;
    }
    return <Badge variant="outline">Upcoming</Badge>;
  };

  const getDealTypeBadge = (dealType: string) => {
    const typeColors = {
      flash_sale: 'bg-red-500',
      limited_time: 'bg-blue-500',
      clearance: 'bg-orange-500',
      seasonal: 'bg-purple-500',
      bundle: 'bg-green-500',
    };

    return (
      <Badge variant="default" className={typeColors[dealType as keyof typeof typeColors] || 'bg-gray-500'}>
        {dealType.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  const filteredDeals = inventoryData?.deals.filter(deal => {
    const matchesSearch = 
      deal.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      deal.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      deal.deal_title.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && deal.is_deal_active) ||
      (statusFilter === 'expired' && deal.is_deal_expired) ||
      (statusFilter === 'sold_out' && deal.is_deal_sold_out);

    const matchesType = dealTypeFilter === 'all' || deal.deal_type === dealTypeFilter;

    return matchesSearch && matchesStatus && matchesType;
  }) || [];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Deal Inventory</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={fetchDealInventory}>Try Again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Deal Inventory</h1>
          <p className="text-gray-600 mt-2">Monitor and manage your deal inventory</p>
        </div>
        <Button onClick={fetchDealInventory} variant="outline">
          <BarChart3 className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Deals</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inventoryData?.total_deals || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Deals</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{inventoryData?.active_deals || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sold Out</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{inventoryData?.sold_out_deals || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expired</CardTitle>
            <Clock className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">{inventoryData?.expired_deals || 0}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search products, SKU, or deal title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="sold_out">Sold Out</SelectItem>
              </SelectContent>
            </Select>

            <Select value={dealTypeFilter} onValueChange={setDealTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by deal type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="flash_sale">Flash Sale</SelectItem>
                <SelectItem value="limited_time">Limited Time</SelectItem>
                <SelectItem value="clearance">Clearance</SelectItem>
                <SelectItem value="seasonal">Seasonal</SelectItem>
                <SelectItem value="bundle">Bundle</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Deal Inventory Table */}
      <Card>
        <CardHeader>
          <CardTitle>Deal Inventory ({filteredDeals.length} items)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredDeals.map((deal) => (
              <div key={deal.variant_id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-lg">{deal.product_name}</h3>
                      {getStatusBadge(deal)}
                      {getDealTypeBadge(deal.deal_type)}
                    </div>
                    <p className="text-sm text-gray-600 mb-1">SKU: {deal.sku}</p>
                    {deal.deal_title && (
                      <p className="text-sm text-gray-700 mb-2">{deal.deal_title}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg font-bold text-green-600">
                        ₹{deal.sale_price.toLocaleString()}
                      </span>
                      <span className="text-sm text-gray-500 line-through">
                        ₹{deal.base_price.toLocaleString()}
                      </span>
                      <Badge variant="outline" className="text-green-600">
                        -{deal.discount_percentage}%
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500">
                      {format(new Date(deal.deal_start_date), 'MMM dd, yyyy')} - {format(new Date(deal.deal_end_date), 'MMM dd, yyyy')}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{deal.deal_quantity_total}</div>
                    <div className="text-xs text-gray-600">Total Quantity</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{deal.deal_quantity_sold}</div>
                    <div className="text-xs text-gray-600">Sold</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">{deal.deal_quantity_remaining}</div>
                    <div className="text-xs text-gray-600">Remaining</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{deal.stock_quantity}</div>
                    <div className="text-xs text-gray-600">Stock</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Sales Progress</span>
                    <span className="font-medium">{deal.deal_sold_percentage}%</span>
                  </div>
                  <Progress value={deal.deal_sold_percentage} className="h-2" />
                </div>

                <div className="mt-4 pt-4 border-t grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Available Stock:</span>
                    <span className="ml-2 font-medium">{deal.available_quantity}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Status:</span>
                    <span className="ml-2 font-medium capitalize">{deal.status}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Revenue:</span>
                    <span className="ml-2 font-medium">
                      ₹{(deal.sale_price * deal.deal_quantity_sold).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}

            {filteredDeals.length === 0 && (
              <div className="text-center py-8">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No deals found</h3>
                <p className="text-gray-600">Try adjusting your filters or search terms.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 