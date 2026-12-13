// Voucher Service - API calls for voucher management

import { API_CONFIG, apiRequest } from '@/config/api';
import type {
  Voucher,
  VoucherRedemption,
  VoucherSettlement,
  VoucherAnalytics,
  StoreAnalytics,
  CreateVoucherInput,
  VoucherFilters,
  UnlockedVoucherItem,
  UnlockedVouchersResponse,
  UpdateUnlockedVoucherInput,
  ValidateVoucherInput,
  RedeemVoucherInput,
} from '@/types/voucher';

// ==================== ADMIN APIS ====================

export const voucherService = {
  // Voucher CRUD
  async getVouchers(filters?: VoucherFilters) {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    
    const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.LIST}?${params.toString()}`;
    return apiRequest<{
      vouchers: Voucher[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    }>(endpoint);
  },

  async getVoucherById(id: string) {
    return apiRequest<{ voucher: Voucher }>(
      API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.BY_ID(id)
    );
  },

  async getVoucherByCode(code: string) {
    return apiRequest<{ voucher: Voucher }>(
      API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.BY_CODE(code)
    );
  },

  /** Unlocked coupons by users (Spend ₹2,500→₹500, ₹5,000→₹1,500) + redemption status */
  async getUnlockedVouchers(params?: {
    page?: number;
    limit?: number;
    status?: 'UNLOCKED' | 'REDEEMED' | 'EXPIRED';
    tierKey?: string;
    customerId?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const search = new URLSearchParams();
    if (params?.page != null) search.set('page', String(params.page));
    if (params?.limit != null) search.set('limit', String(params.limit));
    if (params?.status) search.set('status', params.status);
    if (params?.tierKey) search.set('tierKey', params.tierKey);
    if (params?.customerId) search.set('customerId', params.customerId);
    if (params?.sortBy) search.set('sortBy', params.sortBy);
    if (params?.sortOrder) search.set('sortOrder', params.sortOrder);
    const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.UNLOCKED}?${search.toString()}`;
    return apiRequest<UnlockedVouchersResponse>(endpoint);
  },

  /** Update unlocked voucher (admin): status, redeemedAt, redemptionOrder */
  async updateUnlockedVoucher(id: string, data: UpdateUnlockedVoucherInput) {
    return apiRequest<UnlockedVoucherItem>(
      API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.UNLOCKED_UPDATE(id),
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }
    );
  },

  async createVoucher(data: CreateVoucherInput) {
    return apiRequest<{ voucher: Voucher; plainCode: string; qrCodeUrl?: string }>(
      API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.CREATE,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  async bulkCreateVouchers(data: { vouchers: CreateVoucherInput[]; options?: { generateQR?: boolean } }) {
    return apiRequest<{ vouchers: Voucher[]; success: boolean; failed: number }>(
      API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.BULK_CREATE,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  async updateVoucher(id: string, data: Partial<CreateVoucherInput>) {
    return apiRequest<{ voucher: Voucher }>(
      API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.UPDATE(id),
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    );
  },

  async deleteVoucher(id: string) {
    return apiRequest(API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.DELETE(id), {
      method: 'DELETE',
    });
  },

  async permanentDeleteVoucher(id: string) {
    return apiRequest(API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.PERMANENT_DELETE(id), {
      method: 'DELETE',
    });
  },

  async activateVoucher(id: string) {
    return apiRequest<{ voucher: Voucher }>(
      API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.ACTIVATE(id),
      {
        method: 'POST',
      }
    );
  },

  async deactivateVoucher(id: string) {
    return apiRequest<{ voucher: Voucher }>(
      API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.DEACTIVATE(id),
      {
        method: 'POST',
      }
    );
  },

  // Analytics
  async getDashboardSummary(startDate?: string, endDate?: string) {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.ANALYTICS.SUMMARY}?${params.toString()}`;
    return apiRequest<VoucherAnalytics>(endpoint);
  },

  async getStoreAnalytics(startDate?: string, endDate?: string, limit?: number) {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    if (limit) params.append('limit', String(limit));
    
    const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.ANALYTICS.STORES}?${params.toString()}`;
    return apiRequest<{ analytics: StoreAnalytics[] }>(endpoint);
  },

  async getBrandAnalytics(startDate?: string, endDate?: string) {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.ANALYTICS.BRANDS}?${params.toString()}`;
    return apiRequest(endpoint);
  },

  async getCostToCompanyReport(startDate?: string, endDate?: string, filters?: { storeId?: string; voucherType?: string }) {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    if (filters?.storeId) params.append('storeId', filters.storeId);
    if (filters?.voucherType) params.append('voucherType', filters.voucherType);
    
    const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.ANALYTICS.CTC}?${params.toString()}`;
    return apiRequest(endpoint);
  },

  async getFraudDetectionReport(startDate?: string, endDate?: string, limit?: number) {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    if (limit) params.append('limit', String(limit));
    
    const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.ANALYTICS.FRAUD}?${params.toString()}`;
    return apiRequest(endpoint);
  },

  async getPerformanceReport(filters?: { startDate?: string; endDate?: string; voucherType?: string; storeId?: string }) {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
    }
    
    const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.ANALYTICS.PERFORMANCE}?${params.toString()}`;
    return apiRequest(endpoint);
  },

  // Settlements
  async getPendingSettlements(storeId?: string) {
    const params = new URLSearchParams();
    if (storeId) params.append('storeId', storeId);
    
    const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.SETTLEMENTS.PENDING}?${params.toString()}`;
    return apiRequest<{ settlements: VoucherSettlement[] }>(endpoint);
  },

  async calculateSettlement(data: { storeId: string; startDate: string; endDate: string }) {
    return apiRequest<{ settlement: VoucherSettlement }>(
      API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.SETTLEMENTS.CALCULATE,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  async processSettlement(settlementId: string, data: {
    paymentMethod: string;
    paymentReference?: string;
    amount?: number;
    paymentDate?: string;
  }) {
    return apiRequest<{ settlement: VoucherSettlement }>(
      API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.SETTLEMENTS.PROCESS(settlementId),
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  async approveSettlement(settlementId: string) {
    return apiRequest<{ settlement: VoucherSettlement }>(
      API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.SETTLEMENTS.APPROVE(settlementId),
      {
        method: 'POST',
      }
    );
  },

  async getSettlementReport(startDate?: string, endDate?: string) {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.ADMIN.SETTLEMENTS.REPORT}?${params.toString()}`;
    return apiRequest(endpoint);
  },
};

// ==================== STORE/POS APIS ====================

export const posService = {
  async validateVoucher(data: ValidateVoucherInput) {
    return apiRequest<{
      success: boolean;
      valid: boolean;
      voucher?: {
        voucherCode: string;
        name: string;
        voucherType: string;
        status: string;
      };
      discount?: {
        discountAmount: number;
        details: Record<string, unknown>;
      };
      message: string;
      error?: string;
    }>(API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.STORE.VALIDATE, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async redeemVoucher(data: RedeemVoucherInput) {
    return apiRequest<{
      success: boolean;
      message: string;
      redemption: VoucherRedemption;
      finalAmount: number;
      discountApplied: number;
    }>(API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.STORE.REDEEM, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async scanQR(data: { qrData: string; storeId: string; staffId?: string; cart: unknown }) {
    return apiRequest(API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.STORE.SCAN_QR, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getTodayRedemptions(storeId: string) {
    const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.STORE.TODAY}?storeId=${storeId}`;
    return apiRequest<{
      redemptions: VoucherRedemption[];
      totalDiscount: number;
      totalRedemptions: number;
    }>(endpoint);
  },

  async getRedemptions(storeId: string, filters?: { startDate?: string; endDate?: string; channel?: string; page?: number; limit?: number }) {
    const params = new URLSearchParams({ storeId });
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    
    const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.STORE.REDEMPTIONS}?${params.toString()}`;
    return apiRequest<{
      redemptions: VoucherRedemption[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
      };
    }>(endpoint);
  },

  async getStoreSummary(storeId: string, startDate?: string, endDate?: string) {
    const params = new URLSearchParams({ storeId });
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.STORE.SUMMARY}?${params.toString()}`;
    return apiRequest(endpoint);
  },

  async getAvailableVouchers(storeId: string, page?: number, limit?: number, channel?: string) {
    const params = new URLSearchParams({ storeId });
    if (page) params.append('page', String(page));
    if (limit) params.append('limit', String(limit));
    if (channel) params.append('channel', channel);
    
    const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.STORE.AVAILABLE}?${params.toString()}`;
    return apiRequest<{ vouchers: Voucher[]; pagination: unknown }>(endpoint);
  },

  async getSettlements(storeId: string, filters?: { status?: string; startDate?: string; endDate?: string; page?: number; limit?: number }) {
    const params = new URLSearchParams({ storeId });
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    
    const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.STORE.SETTLEMENTS}?${params.toString()}`;
    return apiRequest<{
      settlements: VoucherSettlement[];
      pagination: unknown;
    }>(endpoint);
  },

  async getSettlementById(settlementId: string, storeId: string) {
    const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.STORE.SETTLEMENT_BY_ID(settlementId)}?storeId=${storeId}`;
    return apiRequest<{ settlement: VoucherSettlement }>(endpoint);
  },

  async getMonthlySettlementSummary(storeId: string) {
    const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VOUCHERS.STORE.MONTHLY_SUMMARY}?storeId=${storeId}`;
    return apiRequest(endpoint);
  },
};

