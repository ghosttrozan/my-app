# BillFlow — Billing & GST Management — Architecture

## Overview

Multi-tenant SaaS-style billing app. Each user owns customers, products, invoices, and settings. Auth via NextAuth (Credentials). MongoDB via Mongoose.

## Folder Structure

```
my-app/
├── app/
│   ├── (auth)/                    # Public auth routes
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   └── forgot-password/page.tsx
│   ├── (dashboard)/               # Protected app shell
│   │   ├── layout.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── customers/page.tsx
│   │   ├── products/page.tsx
│   │   ├── billing/page.tsx
│   │   ├── invoices/page.tsx
│   │   ├── invoices/[id]/page.tsx
│   │   ├── reports/page.tsx
│   │   └── settings/page.tsx
│   ├── api/auth/[...nextauth]/route.ts
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                        # Shadcn primitives
│   ├── layout/                    # Sidebar, header, theme
│   ├── dashboard/
│   ├── customers/
│   ├── products/
│   ├── billing/
│   ├── invoices/
│   └── reports/
├── lib/
│   ├── db.ts                      # MongoDB connection
│   ├── auth.ts                    # NextAuth config
│   ├── utils.ts
│   ├── invoice-utils.ts           # GST calc, numbering
│   ├── pdf-generator.ts
│   └── excel-export.ts
├── models/                        # Mongoose schemas
├── actions/                       # Server actions per domain
├── store/                         # Zustand (billing cart)
├── types/
├── middleware.ts                  # Route protection
└── .env.example
```

## Data Models

| Model    | Key fields | Relations |
|----------|------------|-----------|
| User     | name, businessName, email, username, password, gstNumber | — |
| Customer | name, mobile, gstNumber, address | userId |
| Product  | name, hsn, gstRate, price, stock | userId |
| Invoice  | invoiceNumber, customer snapshot, items[], gst breakdown, total | userId |
| Settings | business profile, logo | userId (1:1) |

## Invoice Number

`INV-000001` — atomic counter per user in Settings or dedicated Counter field.

## Auth Flow

- Credentials provider (email/username + password)
- JWT session with userId
- middleware protects `/dashboard`, `/customers`, etc.

## Module Order

1. Foundation (deps, UI, DB, models)
2. Authentication
3. Dashboard layout + settings seed
4. Customers
5. Products
6. Quick Billing + Invoice create
7. Invoice view / print / PDF
8. Invoice history
9. Reports + exports
10. Settings page
