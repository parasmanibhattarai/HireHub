# HireHub Handover Notes

This document summarizes the work completed so far, the current architecture touchpoints, and what the next developer should know to continue development.

## Project overview
- **Backend**: Node.js/Express API under `backend/`.
- **Frontend**: Next.js app under `frontend/`.
- **Auth/roles**: Distinct roles for `CUSTOMER`, `SUPPLIER_ADMIN`, and `ADMIN` with role-guarded dashboards.

## Key product changes delivered

### 1) Role-based portal login and redirect
- **Goal**: Prevent customers from logging into supplier portal (and vice versa), and ensure logins route to the correct portal.
- **Backend**: `/auth/login` accepts optional `portal` field (`CUSTOMER` or `SUPPLIER`) and rejects mismatched roles with HTTP 403.
  - `backend/src/routes/auth.routes.js`
  - `backend/src/services/auth.service.js`
- **Frontend**: Login pages send the `portal` field.
  - `frontend/app/login/customer/page.js`
  - `frontend/app/login/supplier/page.js`
- **Routing**: The auth helper uses the user role to decide the dashboard route.
  - `frontend/lib/auth.js`

### 2) Frontend integration across portals
- **General**: Most pages now fetch real data via the API and display it in the UI.
- **Customer**:
  - Dashboard: real bookings + catalog fetch. Quote shortcut added.
    - `frontend/app/dashboard/customer/page.js`
  - Jobs: uses `/bookings/mine` + cancel/off-hire/invoice actions.
    - `frontend/app/dashboard/customer/jobs/page.js`
  - Equipment/Price list: loads `/products/catalog` and allows quote requests (`/quotes/request`).
    - `frontend/app/dashboard/customer/price-list/page.js`
  - Quotes page: view/accept/decline quotes.
    - `frontend/app/dashboard/customer/quotes/page.js`
  - Profile: writes to `/users/me` (email disabled) with validation.
    - `frontend/app/dashboard/customer/profile/page.js`
- **Supplier**:
  - Dashboard: uses `/suppliers/me`, `/products/stats`, `/bookings/supplier`.
    - `frontend/app/dashboard/supplier/page.js`
  - Activity: uses `/bookings/supplier`, updates status via `/bookings/supplier/:id/status`.
    - `frontend/app/dashboard/supplier/activity/page.js`
  - Products: list/stats/create/update/delete products.
    - `frontend/app/dashboard/supplier/products/page.js`
  - Profile: business/contact/billing/notifications wiring + validation.
    - `frontend/app/dashboard/supplier/profile/page.js`
- **Admin**:
  - Dashboard: overview entry point.
    - `frontend/app/dashboard/admin/page.js`
  - Quotes: respond to quote requests.
    - `frontend/app/dashboard/admin/quotes/page.js`
  - Notifications: list and mark read.
    - `frontend/app/dashboard/admin/notifications/page.js`
  - Admin navbar with notifications count.
    - `frontend/components/admin/AdminNav.jsx`

### 3) Quotes + Admin notifications
- **Quote requests** now create a notification for the admin, and the response includes `notifiedAdmin: true`.
  - `backend/src/controllers/quote.controller.js`
- **Admin notifications**:
  - `backend/src/models/Notification.js`
  - `backend/src/routes/notifications.routes.js`
  - `backend/src/app.js` wires `/api/notifications`

### 4) User profile API (customer)
- `PATCH /api/users/me` updates name/phone fields.
  - `backend/src/controllers/user.controller.js`
  - `backend/src/routes/users.routes.js`
  - `backend/src/app.js`

### 5) Supplier schema + address updates
- Supplier billing fields added.
  - `backend/src/models/Supplier.js`
- Address update endpoint added.
  - `backend/src/controllers/supplier.controller.js` (`updateAddress`)
  - `backend/src/routes/suppliers.routes.js`

### 6) Equipment catalog data
- **Dummy products seed** to populate equipment list for customer quote requests.
  - `backend/src/scripts/seedDummyProducts.js`
  - `backend/package.json` script: `seed:dummy-products`
- **Unique product identifier**: `productCode` (UUID, unique/sparse).
  - `backend/src/models/Product.js`

### 7) Next.js image host fix
- Allowed `example.com` in `next.config.mjs` to prevent `next/image` hostname error.
  - `frontend/next.config.mjs`

### 8) Form validation (frontend)
- Added client-side validation with inline errors:
  - Customer profile personal fields.
    - `frontend/app/dashboard/customer/profile/page.js`
  - Supplier profile business/contact/billing.
    - `frontend/app/dashboard/supplier/profile/page.js`

## API surface used by frontend
- **Auth**: `/api/auth/login`, `/api/auth/register`, `/api/auth/me`, `/api/auth/logout`
- **Users**: `/api/users/me`
- **Suppliers**: `/api/suppliers/me`, `/api/suppliers/me/business`, `/api/suppliers/me/address`, `/api/suppliers/me/contact`, `/api/suppliers/me/billing`, `/api/suppliers/me/notifications`
- **Products**: `/api/products/catalog`, `/api/products/mine`, `/api/products/stats`, `/api/products/:id`
- **Bookings**: `/api/bookings/mine`, `/api/bookings/supplier`, `/api/bookings/:id/cancel`, `/api/bookings/:id/off-hire`, `/api/bookings/supplier/:id/status`
- **Quotes**: `/api/quotes/request`, `/api/quotes/mine`, `/api/quotes`, `/api/quotes/:id/respond`, `/api/quotes/:id/accept`, `/api/quotes/:id/decline`
- **Notifications**: `/api/notifications`, `/api/notifications/:id/read`

Full OpenAPI is in `backend/src/docs/openapi.js`.

## Auth + routing helpers
- `frontend/lib/api.js`: wrapper for API calls; injects auth token when present.
- `frontend/lib/auth.js`: token + user helpers; portal redirect by role.
- `frontend/lib/useAuth.js`: auth guard hook; calls `/auth/me`.

## Data seeding
- Run to add dummy equipment:
  - `cd backend`
  - `npm run seed:dummy-products`

## Configuration
- Backend environment: `backend/src/.env` and `backend/src/config/env.js`.
- Next.js image config: `frontend/next.config.mjs`.

## Known behavior / notes
- Customer profile business section is still marked “available soon” in UI, but personal info is live.
- Admin pages are gated with `useAuthGuard({ requiredRoles: ["ADMIN"] })`.
- Supplier profile uses `SUPPLIER_ADMIN` role.
- Notifications are not real-time; only fetched on page load.

## Suggested next steps
- Add server-side validation for profile updates to mirror frontend validation.
- Add email/sms notification delivery if required (currently just stored in DB).
- Add supplier/customer profile persistence for business fields (customer business section is still disabled).
- Review OpenAPI docs to ensure any new endpoints are reflected.

## Quick file map
- Backend routes entry: `backend/src/app.js`
- Auth: `backend/src/routes/auth.routes.js`, `backend/src/services/auth.service.js`
- Quotes: `backend/src/controllers/quote.controller.js`, `backend/src/routes/quote.routes.js`
- Notifications: `backend/src/models/Notification.js`, `backend/src/routes/notifications.routes.js`
- Supplier: `backend/src/models/Supplier.js`, `backend/src/controllers/supplier.controller.js`, `backend/src/routes/suppliers.routes.js`
- Users: `backend/src/controllers/user.controller.js`, `backend/src/routes/users.routes.js`
- Products: `backend/src/models/Product.js`
- Seed script: `backend/src/scripts/seedDummyProducts.js`

