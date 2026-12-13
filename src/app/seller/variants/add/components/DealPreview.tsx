'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Clock, Tag, Percent, Users, Star, Zap, AlertTriangle, Eye, ShoppingCart, Heart, Timer, TrendingUp } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

interface DealInfo {
  deal_title?: string;
  deal_description?: string;
  deal_type?: 'flash_sale' | 'limited_time' | 'bundle' | 'clearance' | 'seasonal';
  deal_start_date?: string;
  deal_end_date?: string;
  deal_discount_percentage?: number;
  deal_quantity_total?: number;
  deal_quantity_remaining?: number;
  deal_quantity_sold?: number;
  deal_minimum_purchase?: number;
  deal_maximum_purchase?: number;
  deal_terms_conditions?: string;
  deal_highlights?: string[];
  deal_tags?: string[];
  deal_priority?: 'low' | 'medium' | 'high' | 'urgent';
  deal_featured?: boolean;
  deal_exclusive?: boolean;
  deal_early_access?: boolean;
  deal_auto_extend?: boolean;
  deal_extend_threshold?: number;
  deal_notification_sent?: boolean;
}

interface DealPreviewProps {
  dealInfo: DealInfo;
  basePrice: number;
  productName: string;
  productImage?: string;
}

export default function DealPreview({
  dealInfo,
  basePrice,
  productName,
  productImage
}: DealPreviewProps) {
  const salePrice = basePrice * (1 - (dealInfo.deal_discount_percentage || 0) / 100);
  const savings = basePrice - salePrice;
  const progressPercentage = ((dealInfo.deal_quantity_total || 0) - (dealInfo.deal_quantity_remaining || 0)) / (dealInfo.deal_quantity_total || 1) * 100;
  
  const isDealActive = () => {
    const now = new Date();
    const startDate = dealInfo.deal_start_date ? new Date(dealInfo.deal_start_date) : null;
    const endDate = dealInfo.deal_end_date ? new Date(dealInfo.deal_end_date) : null;
    
    if (!startDate || !endDate) return false;
    return now >= startDate && now <= endDate;
  };

  const isDealUpcoming = () => {
    const now = new Date();
    const startDate = dealInfo.deal_start_date ? new Date(dealInfo.deal_start_date) : null;
    
    if (!startDate) return false;
    return now < startDate;
  };

  const isDealExpired = () => {
    const now = new Date();
    const endDate = dealInfo.deal_end_date ? new Date(dealInfo.deal_end_date) : null;
    
    if (!endDate) return false;
    return now > endDate;
  };

  const getDealStatus = () => {
    if (isDealExpired()) return 'expired';
    if (isDealActive()) return 'active';
    if (isDealUpcoming()) return 'upcoming';
    return 'inactive';
  };

  const getTimeRemaining = () => {
    const now = new Date();
    const endDate = dealInfo.deal_end_date ? new Date(dealInfo.deal_end_date) : null;
    const diff = endDate ? endDate.getTime() - now.getTime() : 0;
    
    if (diff <= 0) return 'Expired';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days}d ${hours}h left`;
    if (hours > 0) return `${hours}h ${minutes}m left`;
    return `${minutes}m left`;
  };

  const getDealTypeColor = (type: string) => {
    if (!type) return 'bg-blue-500 text-white';
    
    switch (type) {
      case 'flash_sale':
        return 'bg-red-500 text-white';
      case 'limited_time':
        return 'bg-orange-500 text-white';
      case 'bundle':
        return 'bg-purple-500 text-white';
      case 'clearance':
        return 'bg-gray-500 text-white';
      case 'seasonal':
        return 'bg-green-500 text-white';
      default:
        return 'bg-blue-500 text-white';
    }
  };

  const getPriorityColor = (priority: string) => {
    if (!priority) return 'bg-gray-100 text-gray-800';
    
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500 text-white';
      case 'upcoming':
        return 'bg-blue-500 text-white';
      case 'expired':
        return 'bg-red-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  return (
    <Card className="border-2 border-dashed border-orange-300 bg-gradient-to-br from-orange-50 to-red-50 shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Eye className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold text-gray-900">Customer Preview</CardTitle>
              <p className="text-sm text-gray-600">How your deal will appear to customers</p>
            </div>
          </div>
          <Badge className={getStatusColor(getDealStatus())}>
            {getDealStatus().toUpperCase()}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Product Card */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          {/* Product Header */}
          <div className="flex gap-4 mb-4">
            <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center overflow-hidden">
              {productImage ? (
                <img src={productImage} alt={productName} className="w-full h-full object-cover" />
              ) : (
                <Tag className="h-8 w-8 text-gray-400" />
              )}
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg text-gray-900 mb-1">{productName}</h3>
              <div className="flex items-center gap-2 mb-2">
                <Badge className={getDealTypeColor(dealInfo.deal_type || '')}>
                  {(dealInfo.deal_type || 'deal').replace('_', ' ').toUpperCase()}
                </Badge>
                {dealInfo.deal_featured && (
                  <Badge variant="outline" className="border-yellow-500 text-yellow-700">
                    <Star className="h-3 w-3 mr-1" />
                    Featured
                  </Badge>
                )}
                {dealInfo.deal_exclusive && (
                  <Badge variant="outline" className="border-purple-500 text-purple-700">
                    Exclusive
                  </Badge>
                )}
                {dealInfo.deal_early_access && (
                  <Badge variant="outline" className="border-blue-500 text-blue-700">
                    Early Access
                  </Badge>
                )}
              </div>
              <Badge className={getPriorityColor(dealInfo.deal_priority || 'medium')}>
                {(dealInfo.deal_priority || 'medium')} Priority
              </Badge>
            </div>
          </div>

          {/* Deal Title */}
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {dealInfo.deal_title || 'Amazing Deal!'}
            </h2>
            {dealInfo.deal_description && (
              <p className="text-gray-700 text-sm leading-relaxed">{dealInfo.deal_description}</p>
            )}
          </div>

          {/* Pricing Section */}
          <div className="bg-gradient-to-r from-red-50 to-orange-50 p-4 rounded-lg border border-red-200 mb-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-3xl font-bold text-red-600">
                  ${Math.round(salePrice)}
                </span>
                <span className="text-lg text-gray-500 line-through">
                  ${Math.round(basePrice)}
                </span>
              </div>
              <Badge className="bg-red-500 text-white text-lg px-3 py-1">
                -{dealInfo.deal_discount_percentage || 0}%
              </Badge>
            </div>
            <p className="text-green-600 font-semibold text-sm">
              Save ${Math.round(savings)} on this deal!
            </p>
          </div>

          {/* Deal Highlights */}
          {dealInfo.deal_highlights && dealInfo.deal_highlights.length > 0 && (
            <div className="mb-4">
              <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <Zap className="h-4 w-4 text-yellow-500" />
                Deal Highlights
              </h4>
              <ul className="space-y-1">
                {dealInfo.deal_highlights.map((highlight, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm text-gray-700">
                    <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></div>
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Time and Quantity Info */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
              <div className="flex items-center gap-2 text-sm text-blue-700 mb-1">
                <Timer className="h-4 w-4" />
                <span className="font-medium">Time Remaining</span>
              </div>
              <p className="font-bold text-lg text-blue-900">{getTimeRemaining()}</p>
              <p className="text-xs text-blue-600 mt-1">
                {dealInfo.deal_start_date ? new Date(dealInfo.deal_start_date).toLocaleString('en-IN', {
                  timeZone: 'Asia/Kolkata',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
                }) : 'N/A'} - {dealInfo.deal_end_date ? new Date(dealInfo.deal_end_date).toLocaleString('en-IN', {
                  timeZone: 'Asia/Kolkata',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
                }) : 'N/A'}
                <span className="text-gray-500 ml-1">(IST)</span>
              </p>
            </div>

            <div className="bg-green-50 p-3 rounded-lg border border-green-200">
              <div className="flex items-center gap-2 text-sm text-green-700 mb-1">
                <Users className="h-4 w-4" />
                <span className="font-medium">Availability</span>
              </div>
              <p className="font-bold text-lg text-green-900">{dealInfo.deal_quantity_remaining || 0} of {dealInfo.deal_quantity_total || 0} left</p>
              <Progress value={progressPercentage} className="h-2 mt-2" />
              <p className="text-xs text-green-600 mt-1">
                {dealInfo.deal_quantity_sold || 0} sold
              </p>
            </div>
          </div>

          {/* Purchase Limits */}
          <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 mb-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600 font-medium">Purchase Limits:</span>
              <span className="font-bold text-gray-900">
                {dealInfo.deal_minimum_purchase || 1} - {dealInfo.deal_maximum_purchase || 10} units
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3">
              <ShoppingCart className="h-4 w-4 mr-2" />
              Buy Now
            </Button>
            <Button variant="outline" className="flex-1 border-gray-300 hover:bg-gray-50">
              <Heart className="h-4 w-4 mr-2" />
              Add to Wishlist
            </Button>
          </div>

          {/* Deal Tags */}
          {dealInfo.deal_tags && dealInfo.deal_tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {dealInfo.deal_tags.map((tag, index) => (
                <Badge key={index} variant="outline" className="text-xs bg-white">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Warning Messages */}
        {(dealInfo.deal_quantity_remaining || 0) <= 5 && (
          <div className="flex items-center gap-3 p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <AlertTriangle className="h-5 w-5 text-orange-600" />
            <div>
              <p className="text-sm font-semibold text-orange-800">
                Hurry! Only {dealInfo.deal_quantity_remaining || 0} units left!
              </p>
              <p className="text-xs text-orange-700">This deal is selling fast</p>
            </div>
          </div>
        )}

        {isDealExpired() && (
          <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <div>
              <p className="text-sm font-semibold text-red-800">
                This deal has expired
              </p>
              <p className="text-xs text-red-700">Check back for new deals</p>
            </div>
          </div>
        )}

        {/* Terms & Conditions */}
        {dealInfo.deal_terms_conditions && (
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <p className="text-xs font-medium text-gray-700 mb-2">Terms & Conditions:</p>
            <p className="text-xs text-gray-600 leading-relaxed">{dealInfo.deal_terms_conditions}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
} 