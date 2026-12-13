# LMD Admin — API Reference

This document lists **admin APIs consumed by the `lmd-admin` Next.js app**. Endpoints are implemented in the **`Lmd_user`** backend (`/lmd/api/v1/...`) unless noted otherwise.

**Canonical frontend registry:** [`src/config/api.ts`](../src/config/api.ts)  
**Backend route sources:** `Lmd_user/common/routes/`, `Lmd_user/modules/retail/routes/`, `Lmd_user/Routes/`

---

## Overview

| Item | Value |
|------|--------|
| API prefix | `/lmd/api/v1` |
| Local backend (typical) | `http://localhost:4000` |
| Admin app proxy | Next.js rewrites `/lmd/api/*` → `NEXT_PUBLIC_API_BASE_URL/lmd/api/*` ([`next.config.ts`](../next.config.ts)) |
| Auth header | `Authorization: Bearer <admin_token>` |
| Content-Type | `application/json` (unless uploading via presigned URL) |

### Authentication

1. **Login:** `POST /lmd/api/v1/auth/customer/login` — admin users authenticate with email, phone, or username ([`src/app/login/page.tsx`](../src/app/login/page.tsx)).
2. **Token storage:** `localStorage.admin_token` and `localStorage.admin_user` ([`src/config/api.ts`](../src/config/api.ts) `getDefaultHeaders()`).
3. **Role checks:** Most admin routes require role `ADMIN`. Some also allow `MANAGER` (e.g. vendor create, username check). Dashboard/analytics use `verifyAdmin` (ADMIN only).

### Standard response shape

```json
{
  "success": true,
  "message": "Optional message",
  "data": { }
}
```

Errors typically return `success: false` with HTTP `401` / `403` / `500`.

---

## Admin UI → API map

| Admin route | Primary APIs |
|-------------|----------------|
| `/dashboard` | Dashboard stats, activities, quick-stats |
| `/analytics` | Admin analytics (comprehensive, monthly, customers, vendors, CSV download) |
| `/customers` | Auth admin customers |
| `/vendors`, `/vendors/create` | Vendor admin, create, impersonate |
| `/products`, `/products/add`, `/products/[id]/edit` | Admin products, products CRUD, variants |
| `/products/bulkactions` | Products bulk-action, toggle-attribute |
| `/categories`, `/subcategories` | Categories v1 admin list + CRUD |
| `/brands` | Brands admin |
| `/orders`, `/orders/[id]` | Orders admin |
| `/payouts` | Payouts admin (+ movies payouts) |
| `/vouchers/*` | Admin vouchers (via `voucherService`) |
| `/discounts` | Retail discounts admin |
| `/advertising` | Advertising banners/carousels |
| `/notifications` | Notifications admin (via `notificationService`) |
| `/fcm-messaging` | Admin FCM |
| `/wishlist` | Wishlist admin |
| `/settings` | (mostly client-side; no dedicated admin settings API in config) |

---

## 1. Dashboard

**Base:** `/lmd/api/v1/admin/dashboard`  
**Auth:** `authenticate` + `verifyAdmin`  
**UI:** `/dashboard`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/stats` | Platform totals (users, products, orders, revenue, growth) |
| GET | `/activities` | Recent activity feed (`?limit=10`) |
| GET | `/monthly-revenue` | Monthly revenue series (`?months=6`) |
| GET | `/analytics` | Conversion, top vendors, category performance |
| GET | `/quick-stats` | Widget stats (revenue, pending approvals, low stock) |

See also: [`Docs/ADMIN_DASHBOARD_APIS.md`](../../Docs/ADMIN_DASHBOARD_APIS.md) for detailed response examples.

---

## 2. Analytics (reports & export)

**Base:** `/lmd/api/v1/admin/analytics`  
**Auth:** `authenticate` + `verifyAdmin`  
**UI:** `/analytics`, `/analytics/download`, `/analytics/products-export`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/comprehensive` | Full analytics overview |
| GET | `/monthly-products` | Product metrics by month |
| GET | `/monthly-revenue` | Revenue metrics by month |
| GET | `/customers` | Customer analytics |
| GET | `/vendors` | Vendor analytics |
| GET | `/download/comprehensive` | CSV export — comprehensive |
| GET | `/download/monthly-products` | CSV export — products |
| GET | `/download/monthly-revenue` | CSV export — revenue |
| GET | `/download/customers` | CSV export — customers |
| GET | `/download/vendors` | CSV export — vendors |
| GET | `/download/all` | CSV export — all reports |

**Note:** `/analytics/products-export` also calls `GET /lmd/api/v1/admin/products` (legacy export route in backend).

---

## 3. FCM (push notifications)

**Base:** `/lmd/api/v1/admin/fcm`  
**Auth:** Bearer token + role `ADMIN`  
**UI:** `/fcm-messaging`  
**Client:** [`src/lib/api/fcm.ts`](../src/lib/api/fcm.ts)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/send-to-user` | Send notification to one user |
| POST | `/send-to-topic` | Send to FCM topic |
| POST | `/broadcast` | Broadcast to all users |
| GET | `/stats` | Token/user statistics |
| GET | `/topics` | List topics |
| POST | `/topics` | Create topic |
| PUT | `/topics/:topicId` | Update topic |
| DELETE | `/topics/:topicId` | Delete topic |
| GET | `/tokens` | List FCM tokens (`?page`, `?limit`, filters) |
| GET | `/history` | Sent notification history |
| POST | `/history/:id/resend` | Resend a past notification |

---

## 4. Auth — customers & impersonation

**Base:** `/lmd/api/v1/auth`  
**Auth:** `authenticate` + `authorize([ADMIN])` (except where noted)  
**UI:** `/customers`, FCM user picker

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/customer/login` | Login (admin uses same endpoint as customers) |
| POST | `/customer/logout` | Logout |
| GET | `/admin/customers` | List customers (pagination, filters) |
| GET | `/admin/customers/analytics` | Customer analytics (`?period=30d`) |
| GET | `/admin/customers/:id` | Customer detail |
| PATCH | `/admin/customers/:id/status` | Update customer status |
| PATCH | `/admin/customers/bulk-status` | Bulk status update |
| PUT | `/admin/customers/:id` | Update customer (optional `profileImage` upload) |
| DELETE | `/admin/customers/:id` | Delete customer (`?permanent=true` for hard delete) |
| PATCH | `/admin/customers/:customerId/verification` | Update verification flags |
| POST | `/admin/customers/:customerId/resend-verification-email` | Resend verification email |
| POST | `/admin/customers/:customerId/send-otp` | Send phone OTP |
| POST | `/admin/customers/:customerId/verify-otp` | Verify phone OTP |
| POST | `/admin/impersonate/vendor` | Get seller token for vendor dashboard (`verifyAdmin`) |
| GET | `/admin/check-username` | Username availability (`ADMIN`, `MANAGER`) |

---

## 5. Retail — admin module

**Base:** `/lmd/api/v1/retail/admin`  
**Auth:** `authenticate` + `authorize(['ADMIN'])`  
**UI:** `/products`, `/categories` (list endpoints)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/categories` | All categories (admin view) |
| GET | `/subcategories` | All subcategories (admin view) |
| GET | `/products` | List products (no stock filter; query validated) |
| GET | `/variants` | All variants (admin) |
| POST | `/variants/bulk-activate-deals` | Bulk activate deal variants |
| POST | `/upload/image` | Presigned URL for admin image upload |
| * | `/advertising/*` | See [Advertising](#12-advertising) (mounted under admin router) |

---

## 6. Products & variants

**Base:** `/lmd/api/v1/retail/products` and `/lmd/api/v1/retail/variants`  
**Auth:** `ADMIN` or `SELLER` on write routes  
**UI:** `/products`, `/products/add`, `/products/[id]/edit`, variant pages

### Products

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List products (public query; admin may use for wishlist) |
| GET | `/:id` | Product by ID |
| POST | `/` | Create product |
| PUT | `/:id` | Update product |
| DELETE | `/:id` | Delete product |
| PATCH | `/:id/status` | Update product status |
| PATCH | `/:productId/toggle-attribute` | Toggle product attribute |
| POST | `/bulk-action` | Bulk product actions |
| POST | `/bulk-toggle-attributes` | Bulk attribute toggles |
| POST | `/upload-url` | Presigned image upload URL |
| GET | `/vendor/:vendorStoreId` | Products by vendor store |

### Variants (nested & standalone)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/products/:productId/variants` | Variants for a product |
| POST | `/products/:productId/variants` | Create variant |
| GET | `/variants/:variantId` | Get variant |
| PUT | `/variants/:variantId` | Update variant |
| DELETE | `/variants/:variantId` | Delete variant |

---

## 7. Categories

### V1 (flat)

**Base:** `/lmd/api/v1/retail/categories`  
**UI:** `/categories`, `/subcategories`, `/brands` (picker)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List categories (`?type=`) |
| POST | `/` | Create category |
| PUT | `/:id` | Update category |
| DELETE | `/:id` | Delete category |
| POST | `/upload-url` | Presigned upload URL |
| GET | `/:categoryId/subcategories` | Subcategories for category |
| POST | `/:categoryId/subcategories` | Create subcategory |
| PUT | `/:categoryId/subcategories/:id` | Update subcategory |
| DELETE | `/:categoryId/subcategories/:id` | Delete subcategory |

### V2 (hierarchical)

**Base:** `/lmd/api/v1/retail/categories/v2`  
**Config:** `API_CONFIG.ENDPOINTS.RETAIL.CATEGORIES_V2`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List v2 categories |
| GET | `/:categoryId` | Category by ID |
| GET | `/search/all` | Search categories |
| POST | `/admin/create` | Create category (`ADMIN`, `SELLER`) |
| PUT | `/admin/:categoryId` | Update category |
| DELETE | `/admin/:categoryId` | Delete (`?force`, `?reassignTo`) |
| POST | `/admin/reorder` | Reorder categories |
| POST | `/admin/bulk` | Bulk operations |
| POST | `/admin/:categoryId/duplicate` | Duplicate category |
| POST | `/admin/:categoryId/attributes` | Add attribute |
| PUT | `/admin/attributes/:attributeId` | Update attribute |
| DELETE | `/admin/attributes/:attributeId` | Delete attribute |
| GET | `/admin/:categoryId/configuration` | Get configuration |
| PUT | `/admin/:categoryId/configuration` | Update configuration |
| PUT | `/admin/:categoryId/content` | Update content |
| POST | `/admin/:categoryId/content/publish` | Publish content |
| GET | `/admin/:categoryId/analytics` | Category analytics |
| POST | `/admin/:categoryId/analytics/calculate` | Recalculate analytics |
| GET | `/admin/analytics/top-performers` | Top categories |
| GET | `/admin/system/comparison` | V1 vs V2 comparison |

---

## 8. Vendors

**Base:** `/lmd/api/v1/retail/vendor`  
**UI:** `/vendors`, `/vendors/create`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin` | List all vendors (filtered) |
| GET | `/admin/statistics` | Vendor statistics |
| GET | `/admin/stores` | All vendor stores |
| GET | `/admin/:vendorId` | Vendor by ID |
| PATCH | `/admin/:vendorId` | Update vendor |
| POST | `/admin/create` | Create vendor + customer (`ADMIN`, `MANAGER`) |
| DELETE | `/:vendor_id` | Delete vendor (`ADMIN`) |

### Vendor images

**Base:** `/lmd/api/v1/retail/vendor/images/:vendorId`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get vendor images |
| POST | `/upload-url` | Presigned upload URL |
| PUT | `/images` | Update image metadata |
| DELETE | `/delete` | Delete image |
| PUT | `/carousel/reorder` | Reorder carousel images |

---

## 9. Brands

**Base:** `/lmd/api/v1/retail/brands`  
**UI:** `/brands`, voucher forms

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` or `/admin/getbrands` | List brands (admin; query validated) |
| GET | `/admin/brand/:brandId` | Brand details |
| POST | `/` or `/admin/create` | Create brand |
| PUT | `/admin/:brandId` | Update brand |
| PATCH | `/:brandId` | Update brand (compat) |
| DELETE | `/admin/:brandId` | Delete brand |
| PUT | `/admin/:brandId/verify` | Verify or reject brand |
| PUT | `/admin/:brandId/priority` | Update priority |
| PUT | `/admin/:brandId/feature` | Set featured priority |
| PUT | `/admin/:brandId/active` | Set active status |
| PATCH | `/admin/:brandId/categories/add` | Add categories |
| PATCH | `/admin/:brandId/categories/remove` | Remove categories |
| PATCH | `/admin/:brandId/subcategories/add` | Add subcategories |
| PATCH | `/admin/:brandId/subcategories/remove` | Remove subcategories |
| POST | `/admin/upload-url` | Presigned brand image URL |
| GET | `/vendor/brands` | Brands for vendor picker (`ADMIN` allowed) |

---

## 10. Orders

**Base:** `/lmd/api/v1/retail/orders`  
**UI:** `/orders`, `/orders/[id]`, `/orders/vendor`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin` | List orders (pagination, filters) |
| GET | `/admin/statistics` | Order statistics |
| GET | `/admin/vendor/:vendorId` | Orders for a vendor |
| GET | `/admin/:orderId` | Order detail |
| DELETE | `/admin/:orderId` | Delete order |
| PATCH | `/admin/:orderId/status` | Update order status |
| PATCH | `/admin/:orderId/cancel` | Cancel order |
| GET | `/admin/:orderId/timeline` | Order timeline |
| GET | `/admin/:orderId/tracking` | Tracking history |
| PUT | `/admin/:orderId/tracking` | Update tracking |
| PUT | `/admin/bulk-tracking` | Bulk tracking update |
| PUT | `/admin/items/:order_item_id/status` | Update line-item status |
| GET | `/admin/all` | Alternate list endpoint |

**UI note:** Order detail page uses `GET /orders/:orderId` (non-admin path) for fetch; status updates use `/admin/...` paths.

---

## 11. Payouts (retail)

**Base:** `/lmd/api/v1/retail/payouts`  
**Auth:** `verifyAdmin` on `/admin/*`  
**UI:** `/payouts`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/statistics` | Payout dashboard stats |
| GET | `/admin/requests` | All payout requests |
| GET | `/admin` | All processed payouts |
| GET | `/admin/:payoutId` | Payout details |
| PUT | `/admin/requests/:requestId/review` | Approve/reject request |
| POST | `/admin/process` | Process payout |
| GET | `/admin/export` | Export payout data |
| GET | `/unpaid-orders/:vendorStoreId` | Unpaid orders (`ADMIN`, `SELLER`) |
| GET | `/unpaid-orders/:vendorStoreId/count` | Unpaid order count |

---

## 12. Movies payouts

**Base:** `/lmd/api/v1/movies/payouts`  
**UI:** `/payouts` (movies tab), `/movies`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/requests` | List payout requests |
| GET | `/admin/payouts` | List payouts |
| PUT | `/admin/requests/:requestId/review` | Review request |
| POST | `/admin/requests/:requestId/process` | Process payout |
| POST | `/calculate` | Calculate earnings (`ADMIN`) |

---

## 13. Vouchers

**Base:** `/lmd/api/v1/retail/admin/vouchers`  
**Auth:** Admin voucher routes (global auth on retail router)  
**UI:** `/vouchers/*`  
**Client:** [`src/services/voucherService.ts`](../src/services/voucherService.ts)

### CRUD

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Search/list vouchers |
| POST | `/` | Create voucher |
| POST | `/bulk` | Bulk create |
| POST | `/upload-url` | Presigned image URL |
| GET | `/code/:code` | Get by code |
| GET | `/:id` | Get by ID |
| PUT | `/:id` | Update voucher |
| DELETE | `/:id` | Soft delete / cancel |
| DELETE | `/:id/permanent` | Permanent delete |
| POST | `/:id/activate` | Activate |
| POST | `/:id/deactivate` | Deactivate |

### Unlocked vouchers

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/unlocked` | List user-unlocked coupons |
| PATCH | `/unlocked/:id` | Update unlocked record |

### Analytics

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/analytics/summary` | Dashboard summary |
| GET | `/analytics/stores` | Store-wise analytics |
| GET | `/analytics/brands` | Brand performance |
| GET | `/analytics/cost-to-company` | CTC report |
| GET | `/analytics/fraud-detection` | Fraud report |
| GET | `/analytics/performance` | Performance report |

### Settlements

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/settlements/pending` | Pending settlements |
| POST | `/settlements/calculate` | Calculate settlement |
| POST | `/settlements/:settlementId/process` | Process settlement |
| POST | `/settlements/:settlementId/approve` | Approve settlement |
| GET | `/settlements/report` | Settlement report |

---

## 14. Discounts

**Base:** `/lmd/api/v1/retail/discounts/admin/discounts`  
**Auth:** `verifyAdmin`  
**UI:** `/discounts`, `/discounts/analytics`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List discounts |
| POST | `/` | Create discount |
| GET | `/stats` | Discount statistics |
| GET | `/categories` | Categories for conditions |
| GET | `/subcategories` | Subcategories for conditions |
| GET | `/analytics` | Discount analytics |
| GET | `/:id` | Get by ID |
| PUT | `/:id` | Update discount |
| DELETE | `/:id` | Delete discount |
| PATCH | `/bulk-status` | Bulk status update |

---

## 15. Advertising

**Base:** `/lmd/api/v1/retail/advertising` (also under `/retail/admin/advertising`)  
**UI:** `/advertising`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/upload-url` | Presigned banner/carousel image URL |
| GET | `/banners` | List banners |
| GET | `/carousels` | List carousels |
| GET | `/analytics` | Advertising analytics |
| POST | `/banners` | Create banner |
| PUT | `/banners/:bannerId` | Update banner |
| DELETE | `/banners/:bannerId` | Delete banner |
| POST | `/carousels` | Create carousel |
| PUT | `/carousels/:carouselId` | Update carousel |
| DELETE | `/carousels/:carouselId` | Delete carousel |
| POST | `/banners/:id/view` | Increment view count |
| POST | `/banners/:id/click` | Increment click count |

Public read routes (`/banners/page/:pageType`, `/seasonal/:season`, etc.) are used for storefront, not admin writes.

---

## 16. Notifications

**Base:** `/lmd/api/v1/retail/notifications`  
**UI:** `/notifications`  
**Client:** [`src/services/notificationService.ts`](../src/services/notificationService.ts)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin` | List notifications |
| GET | `/admin/stats` | Notification statistics |
| GET | `/admin/:notificationId` | Get by ID |
| POST | `/admin/create` | Create notification |
| POST | `/admin/public` | Create public notification |
| POST | `/admin/bulk` | Bulk send |
| PATCH | `/admin/:notificationId/read` | Mark read |
| PATCH | `/admin/mark-all-read` | Mark all read |
| PATCH | `/admin/:notificationId/archive` | Archive |
| DELETE | `/admin/:notificationId` | Delete |

### Email (used with notifications)

**Base:** `/lmd/api/v1/email`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/send` | Send email |
| POST | `/send-with-notification` | Email + in-app notification |
| GET | `/templates` | List templates |
| GET | `/status/:id` | Email delivery status |

---

## 17. Wishlist (admin)

**Base:** `/lmd/api/v1/retail/wishlist`  
**UI:** `/wishlist`, `/wishlist/analytics`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin` | List all wishlist entries |
| GET | `/admin/statistics` | Wishlist stats |
| GET | `/admin/analytics` | Analytics (`?days=`) |
| GET | `/admin/popular` | Popular products |
| GET | `/admin/export` | Export data |
| GET | `/admin/customer/:customerId` | Customer wishlist |
| GET | `/admin/:wishlistId` | Entry by ID |
| DELETE | `/admin/:wishlistId` | Delete entry |
| POST | `/admin/bulk` | Bulk operations |

**Config vs backend:** `api.ts` defines `PATCH .../admin/:id/status`, `.../priority`, and `POST .../move-to-cart`. These are used in the wishlist UI but **may not be implemented** on the current backend — verify before relying on them in new features.

---

## 18. Returns (admin)

**Base:** `/lmd/api/v1/retail/returns`  
**Config:** `API_CONFIG.ENDPOINTS.RETAIL.RETURNS`  
**UI:** Not a dedicated page in `(admin)` yet; endpoints are wired in config for future/admin tooling.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/all` | List returns |
| GET | `/admin/statistics` | Return statistics |
| GET | `/admin/return-items` | List return items |
| GET | `/admin/:returnId` | Return details |
| PUT | `/admin/:returnId/status` | Update return status |
| PUT | `/admin/:returnId/exchange-status` | Update exchange status |
| POST | `/admin/create` | Admin create return |

**Config note:** `ADMIN_COMPLETE` and `ADMIN_UPDATE_ITEM_STATUS` paths in `api.ts` do not match current `returnRoutes.js`.

---

## 19. Legacy / alternate mounts

| Path | Notes |
|------|--------|
| `/api/admin/vouchers` | Legacy mount in `Lmd_user/app.js` (prefer `/lmd/api/v1/retail/admin/vouchers`) |
| `/lmd/api/v1/discounts/admin/discounts` | Top-level discount mount (admin UI uses **retail** path) |

---

## Quick reference — `API_CONFIG` keys

All paths below are under `/lmd/api/v1` unless prefixed. See [`src/config/api.ts`](../src/config/api.ts) for full definitions.

| Config key | Path |
|------------|------|
| `ADMIN.DASHBOARD.*` | `admin/dashboard/*` |
| `ADMIN.ANALYTICS.*` | `admin/analytics/*` |
| `RETAIL.ADMIN_PRODUCTS` | `retail/admin/products` |
| `RETAIL.VENDOR_STORES_ADMIN` | `retail/vendor/admin` |
| `RETAIL.VOUCHERS.ADMIN.*` | `retail/admin/vouchers/*` |
| `RETAIL.PAYOUTS.*` | `retail/payouts/admin/*` |
| `RETAIL.NOTIFICATIONS.*` | `retail/notifications/admin/*` |
| `AUTH.CUSTOMERS` | `auth/admin/customers` |
| `AUTH.IMPERSONATE_VENDOR` | `auth/admin/impersonate/vendor` |
| `MOVIES.PAYOUTS.ADMIN.*` | `movies/payouts/admin/*` |

---

## Example request (cURL)

```bash
curl -X GET \
  "http://localhost:4000/lmd/api/v1/admin/dashboard/stats" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json"
```

Through the admin app (proxied):

```bash
curl -X GET \
  "http://localhost:3000/lmd/api/v1/retail/admin/products?page=1&limit=20" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

## Maintenance

When adding a new admin feature:

1. Implement the route in **`Lmd_user`**.
2. Add the path to **`src/config/api.ts`** under `ENDPOINTS`.
3. Update this document and the **Admin UI → API map** table.
4. For dashboard-only APIs, consider updating [`Docs/ADMIN_DASHBOARD_APIS.md`](../../Docs/ADMIN_DASHBOARD_APIS.md) with response samples.

*Last updated from codebase: May 2026*
