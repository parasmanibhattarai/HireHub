# HireHub Production Readiness Checklist

Legend: [x] done, [ ] pending

## Core functionality
- [x] Role-based login gating (customer vs supplier)
- [x] Admin portal pages (dashboard, quotes, notifications)
- [x] Customer portal integrations (dashboard, jobs, equipment, quotes, profile)
- [x] Supplier portal integrations (dashboard, activity, products, profile)
- [x] Quote request flow with admin notifications
- [x] Dummy product seeding for equipment catalog
- [x] Unique product identifier (`productCode`)
- [x] Next/Image remote host configured

## Authentication & authorization
- [x] `/auth/login` supports portal restrictions for customer/supplier
- [x] Admin login page + admin registration
- [x] Role-based route guards on dashboard pages
- [ ] Enforce server-side role checks on all protected endpoints
- [ ] Centralized permission policy (RBAC matrix)

## Data validation & error handling
- [x] Frontend validation for customer/supplier profiles
- [x] Backend validation for auth/register (with ADMIN)
- [ ] Backend validation for profile updates (users/suppliers)
- [ ] Consistent error payloads across API
- [ ] Global error boundary on frontend for user-friendly errors

## API & backend
- [x] Notifications model + routes
- [x] User profile update endpoint (`/users/me`)
- [x] Supplier address update endpoint
- [ ] Add admin seed or invite flow
- [ ] Add pagination/filtering for quotes, notifications, products
- [ ] Audit logging for admin actions

## Frontend UX
- [x] Admin navigation with notification badge
- [x] Customer quote CTA from dashboard
- [ ] Add loading skeletons and empty states everywhere
- [ ] Improve form validation messages on login/register
- [ ] Add toast notifications for success/error feedback

## Testing
- [ ] Unit tests for auth service and role checks
- [ ] API integration tests (auth, products, quotes, notifications)
- [ ] Frontend component tests for dashboards
- [ ] E2E tests for login flows and quote lifecycle

## Security
- [ ] Password policy enforcement + rate limiting audit
- [ ] Helmet/security headers validation
- [ ] CSRF strategy (if needed) or token storage review
- [ ] Ensure refresh token rotation policy is enforced

## Ops & deployment
- [ ] Environment variable audit + `.env` template
- [ ] Production-ready database config
- [ ] Logging/monitoring (request logs + error tracking)
- [ ] CI pipeline (lint, tests, build)
- [ ] Build + deploy guide

## Documentation
- [x] Handover doc (`HANDOVER.md`)
- [ ] API docs update as endpoints evolve
- [ ] Admin onboarding guide

