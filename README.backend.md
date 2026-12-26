# E-Food backend

## Stack
- Next.js App Router API routes
- Neon PostgreSQL
- Neon Managed Better Auth
- Neon Object Storage (private bucket)
- Vercel deployment

## Required Vercel environment variables
- DATABASE_URL
- NEON_AUTH_BASE_URL
- NEON_AUTH_COOKIE_SECRET
- AWS_ACCESS_KEY_ID
- AWS_SECRET_ACCESS_KEY
- AWS_ENDPOINT_URL_S3
- AWS_REGION
- EFOOD_STORAGE_BUCKET

## Routes
- /auth/sign-up and /auth/sign-in
- /account
- /checkout
- /admin (requires Better Auth user role = admin)
- POST /api/orders
- POST /api/orders/:id/proof
- PATCH /api/admin/orders/:id/payment
- GET /api/orders/:id/receipt

The merchant's bank details are intentionally not fabricated. Configure them in public.store_settings before displaying transfer instructions. Prices in the original catalog are historical and must be confirmed by the merchant before being advertised as current.
