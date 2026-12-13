// Voucher System Types

export enum VoucherType {
  FLAT_DISCOUNT = 'FLAT_DISCOUNT',
  PERCENTAGE_DISCOUNT = 'PERCENTAGE_DISCOUNT',
  BUY_X_GET_Y = 'BUY_X_GET_Y',
  FREE_ITEM = 'FREE_ITEM',
  GIFT_VOUCHER = 'GIFT_VOUCHER',
  FREE_DELIVERY = 'FREE_DELIVERY',
}

export enum VoucherStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  EXPIRED = 'EXPIRED',
  USED = 'USED',
  PARTIALLY_USED = 'PARTIALLY_USED',
  CANCELLED = 'CANCELLED',
}

export enum RedemptionChannel {
  ONLINE = 'ONLINE',
  POS = 'POS',
  BOTH = 'BOTH',
}

export enum StackingRule {
  NO_STACK = 'NO_STACK',
  STACK_SAME_TYPE = 'STACK_SAME_TYPE',
  STACK_WITH_GIFT = 'STACK_WITH_GIFT',
  STACK_ALL = 'STACK_ALL',
}

export interface Voucher {
  _id: string;
  voucherCode?: string;
  codeReference: string;
  name: string;
  description?: string;
  voucherType: VoucherType;
  status: VoucherStatus;
  redemptionChannel: RedemptionChannel;

  // Purchase
  purchasePrice: number;
  purchaseCurrency?: string;
  isPurchasable?: boolean;
  
  // Discount details
  discountValue?: number;
  percentageValue?: number;
  maxDiscountAmount?: number;
  
  // Buy X Get Y
  buyXGetYDetails?: {
    buyQuantity: number;
    getQuantity: number;
    eligibleProductIds: string[];
  };
  
  // Free Item
  freeItemDetails?: {
    product: string;
    brand?: string;
    quantity: number;
    conditions?: {
      minPurchaseAmount?: number;
      applicableProducts?: string[];
      applicableCategories?: string[];
    };
  };
  
  // Gift Voucher
  giftVoucherDetails?: {
    giftValue: number;
    currentBalance: number;
    currentOwner?: string;
  };
  
  // Eligibility
  storeEligibility: {
    isAllStores: boolean;
    storeIds?: string[];
    storeUsageLimits?: Array<{
      store: string;
      limit: number;
      used: number;
    }>;
  };
  
  brandEligibility: {
    isAllBrands: boolean;
    brandIds?: string[];
  };
  
  productEligibility: {
    isAllProducts: boolean;
    productIds?: string[];
    categoryIds?: string[];
  };
  
  // Conditions
  conditions: {
    minOrderValue?: number;
    maxOrderValue?: number;
    firstOrderOnly?: boolean;
    eligibleUserTiers?: string[];
  };
  
  // Validity
  validity: {
    startDate: Date;
    endDate: Date;
  };
  
  // Usage limits
  usageLimits: {
    isUnlimited: boolean;
    totalLimit?: number;
    perUserLimit?: number;
  };
  
  // Stacking
  stackingRule: StackingRule;
  stackableWith?: string[];
  
  // QR Code
  qrCode?: {
    qrCodeUrl: string;
    qrCodeData: string;
  };
  
  // Usage stats
  usageStats: {
    totalUsed: number;
    uniqueUsers: number;
    totalDiscount: number;
    totalRevenue: number;
    lastUsedAt?: Date;
    posRedemptions: number;
    onlineRedemptions: number;
  };
  
  // Terms
  termsAndConditions?: string;
  
  // Image
  imageUrl?: string;
  
  // Metadata
  createdBy: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface VoucherRedemption {
  _id: string;
  redemptionId: string;
  voucher: string | Voucher;
  voucherCode: string;
  customer?: string;
  store: string;
  redeemedByStaff: string;
  invoiceAmount: number;
  discountApplied: number;
  finalAmount: number;
  redemptionMethod: 'CODE' | 'QR_SCAN';
  redemptionChannel: RedemptionChannel;
  status: string;
  redeemedAt: Date;
  items?: Array<{
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    total: number;
  }>;
}

export interface VoucherSettlement {
  _id: string;
  settlementId: string;
  store: string;
  period: {
    startDate: Date;
    endDate: Date;
  };
  totalRedemptions: number;
  totalDiscountGiven: number;
  settlementAmount: number;
  platformFee: number;
  netPayableAmount: number;
  status: 'PENDING' | 'CALCULATED' | 'APPROVED' | 'PAID' | 'CANCELLED';
  processedBy?: string;
  processedAt?: Date;
  paidAt?: Date;
  paymentMethod?: string;
  paymentReference?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface VoucherAnalytics {
  period: {
    startDate: Date;
    endDate: Date;
  };
  voucherStats: {
    total: number;
    active: number;
    used: number;
    expired: number;
  };
  redemptionStats: {
    totalRedemptions: number;
    totalDiscount: number;
    totalRevenue: number;
    posRedemptions: number;
    onlineRedemptions: number;
  };
  topPerformingVouchers: Array<{
    _id: string;
    name: string;
    totalRedemptions: number;
    totalDiscount: number;
  }>;
}

export interface StoreAnalytics {
  storeId: string;
  storeName: string;
  totalRedemptions: number;
  totalDiscountApplied: number;
  totalInvoiceAmount: number;
  avgDiscountPerRedemption: number;
  uniqueVouchersCount: number;
  uniqueUsersCount: number;
}

export interface CreateVoucherInput {
  name: string;
  description?: string;
  voucherType: VoucherType;
  status?: VoucherStatus;
  redemptionChannel?: RedemptionChannel;

  // Purchase (required)
  purchasePrice: number;
  purchaseCurrency?: string;
  isPurchasable?: boolean;
  
  discountValue?: number;
  percentageValue?: number;
  maxDiscountAmount?: number;
  
  buyXGetYDetails?: {
    buyQuantity: number;
    getQuantity: number;
    eligibleProductIds?: string[];
  };
  
  freeItemDetails?: {
    product: string;
    brand?: string;
    quantity: number;
    conditions?: {
      minPurchaseAmount?: number;
      applicableProducts?: string[];
      applicableCategories?: string[];
    };
  };
  
  giftVoucherDetails?: {
    giftValue: number;
    currentOwner?: string;
  };
  
  storeEligibility?: {
    isAllStores: boolean;
    storeIds?: string[];
    storeUsageLimits?: Array<{
      store: string;
      limit: number;
    }>;
  };
  
  brandEligibility?: {
    isAllBrands: boolean;
    brandIds?: string[];
  };
  
  productEligibility?: {
    isAllProducts: boolean;
    productIds?: string[];
    categoryIds?: string[];
  };
  
  conditions?: {
    minOrderValue?: number;
    maxOrderValue?: number;
    firstOrderOnly?: boolean;
    eligibleUserTiers?: string[];
  };
  
  validity: {
    startDate: Date;
    endDate: Date;
  };
  
  usageLimits?: {
    isUnlimited: boolean;
    totalLimit?: number;
    perUserLimit?: number;
  };
  
  stackingRule?: StackingRule;
  stackableWith?: string[];
  termsAndConditions?: string;
  generateQR?: boolean;
  imageUrl?: string;
}

export interface VoucherFilters {
  status?: VoucherStatus;
  voucherType?: VoucherType;
  redemptionChannel?: RedemptionChannel;
  storeId?: string;
  brandId?: string;
  search?: string;
  isPurchasable?: boolean;
  minPrice?: number;
  maxPrice?: number;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/** Unlocked coupon (Spend reward: Stay more, get rewarded!) */
export interface UnlockedVoucherItem {
  _id: string;
  customer: {
    _id: string;
    name?: string;
    email?: string;
    phone?: string;
  };
  voucher: {
    _id: string;
    name: string;
    voucherCode?: string;
    codeReference: string;
    discountValue: number;
    voucherType: string;
  };
  tierKey: string;
  rewardAmount: number;
  minSpendForUnlock: number;
  orderThatUnlocked?: { order_number: string; total_amount: number; created_at: string };
  totalSpendAtUnlock: number;
  status: 'UNLOCKED' | 'REDEEMED' | 'EXPIRED';
  unlockedAt: string;
  expiresAt: string;
  redeemedAt?: string;
  redemptionOrder?: { order_number: string; total_amount: number; created_at: string };
  voucherCodeReference?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UnlockedVouchersResponse {
  success: boolean;
  data: UnlockedVoucherItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/** Admin update payload for an unlocked voucher record */
export interface UpdateUnlockedVoucherInput {
  status?: 'UNLOCKED' | 'REDEEMED' | 'EXPIRED';
  redeemedAt?: string; // ISO date
  redemptionOrder?: string; // Order ID
}

export interface ValidateVoucherInput {
  voucherCode?: string;
  qrData?: string;
  storeId: string;
  staffId?: string;
  cart: {
    subtotal: number;
    items: Array<{
      productId: string;
      quantity: number;
      price: number;
    }>;
  };
}

export interface RedeemVoucherInput {
  voucherCode?: string;
  qrData?: string;
  storeId: string;
  staffId: string;
  customerId?: string;
  invoiceAmount: number;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    total: number;
  }>;
}

