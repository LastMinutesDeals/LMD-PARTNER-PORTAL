// Session for a store cashier logged in directly at the POS terminal —
// deliberately separate from AuthContext's admin/seller session (different
// backend identity entirely, see Lmd_user/modules/retail/models/StoreStaff.js).
const TOKEN_KEY = 'pos_staff_token';
const USER_KEY = 'pos_staff_user';

export interface PosStaffSession {
  token: string;
  staffId: string;
  firstName: string;
  vendorStoreId: string;
}

export const savePosStaffSession = (
  token: string,
  staff: { _id: string; firstName: string; vendorStoreId: string }
) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(
    USER_KEY,
    JSON.stringify({ _id: staff._id, firstName: staff.firstName, vendorStoreId: staff.vendorStoreId })
  );
};

export const getPosStaffSession = (): PosStaffSession | null => {
  if (typeof window === 'undefined') return null;
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const raw = localStorage.getItem(USER_KEY);
    if (!token || !raw) return null;
    const staff = JSON.parse(raw) as { _id: string; firstName: string; vendorStoreId: string };
    if (!staff._id || !staff.vendorStoreId) return null;
    return { token, staffId: staff._id, firstName: staff.firstName, vendorStoreId: staff.vendorStoreId };
  } catch {
    return null;
  }
};

export const clearPosStaffSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};
