# ShopHub

A modern e-commerce platform built with Next.js, featuring a multi-vendor marketplace, real-time inventory management, and a seamless shopping experience.

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router, React 19)
- **Styling:** Tailwind CSS v4 with Framer Motion animations
- **Database:** SQLite via better-sqlite3
- **State:** Zustand for client-side state
- **Auth:** JWT-based with bcrypt password hashing
- **UI:** Heroicons, custom component library

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Seed the database:

```bash
node seed.js
```

3. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Accounts (seeded)

| Role   | Email              | Password   |
|--------|--------------------|------------|
| Admin  | admin@example.com  | admin123   |
| Vendor | vendor@example.com | vendor123  |
| User   | user@example.com   | user123    |

## Project Structure

```
├── app/               # Next.js App Router pages & API routes
│   ├── admin/         # Admin dashboard, products, orders, users
│   ├── vendor/        # Vendor dashboard & product management
│   ├── auth/          # Login / Register
│   ├── products/      # Product listing & detail pages
│   ├── cart/          # Shopping cart
│   ├── checkout/      # Checkout flow
│   └── orders/        # Order history & detail
├── components/        # Reusable UI components
│   ├── ui/            # Button, Input, Modal, Badge, ImageUploader
│   ├── product/       # ProductCard, ProductGrid
│   └── cart/          # CartItem
├── lib/               # Utilities, types, store, helpers
└── public/uploads/    # Uploaded images
```

## Available Scripts

- `npm run dev` – Start development server
- `npm run build` – Build for production
- `npm run start` – Start production server
- `npm run lint` – Run ESLint
