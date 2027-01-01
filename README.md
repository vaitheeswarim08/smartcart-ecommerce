# SmartCart — Smart Product Discovery & Comparison Platform

**Discover. Compare. Choose Smart.**

SmartCart is a full-stack product discovery and side-by-side comparison platform built with React, Vite, Tailwind CSS, Express.js, TypeScript, and MongoDB Atlas (Mongoose), featuring JWT authentication, bcrypt password hashing, role-based access control, customer reviews, wishlists, recently viewed tracking, rule-based recommendations, and an automatic **Demo Mode** when MongoDB credentials are not yet configured.

---

## Features

- **Product Discovery & Homepage**: Hero search, 6 curated categories (Smartphones, Laptops, Electronics, Accessories, Home Appliances, Fashion), tabbed catalog (Trending, Top Rated, Recently Added), and rule-based recommendations.
- **Backend Search, Filter & Sort**: Filter by product name, brand, category, minimum/maximum price, minimum rating, and availability; sort by newest, lowest price, highest price, or highest rating.
- **Side-by-Side Comparison (2–4 Products)**: Highlight differing specification rows, toggle differences only, inspect lowest listed price and highest-rated score, and add/remove items without refreshing. Transparent criteria explanation avoids overclaiming an overall winner on incomplete data.
- **Authentication & Roles**: Registration, login, logout, bcrypt password hashing, JWT Bearer auth held strictly in memory, protected user routes, and one-time initial Admin setup claim.
- **Wishlist & Recently Viewed**: Private per-user saved wishlist (no duplicates) and automatic recently viewed tracking on product detail pages.
- **Ratings & Reviews**: 1–5 star ratings, duplicate review prevention per user/product, owner edit/delete, and automatic average rating recalculation.
- **Admin Dashboard**: Protected management console for adding/editing/deleting products, updating availability inline, managing categories, inspecting users, and moderating reviews.
- **Graceful Demo Mode**: When `MONGODB_URI` is unset, SmartCart runs with an isolated in-memory sample store and clearly displays a **Demo Mode** notice.

---

## Tech Stack

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS v4, React Router, Axios, Lucide React
- **Backend**: Node.js, Express.js, TypeScript (`tsx`)
- **Database**: MongoDB Atlas with Mongoose ODM (plus isolated in-memory Demo Mode fallback)
- **Security**: `bcryptjs`, `jsonwebtoken`, role-based middleware, input sanitization against NoSQL operators

---

## Project Structure

```text
/
├── server.ts                  # Full-stack Express entry point (mounts Vite in dev, dist/ in prod)
├── server/
│   ├── config/                # env.ts, db.ts (MongoDB Atlas + Demo Mode fallback)
│   ├── models/                # Mongoose schemas (User, Category, Product, Review, Wishlist, RecentlyViewed)
│   ├── data/                  # Realistic sample catalog & starter reviews
│   ├── services/              # store.ts (unified repository), recommendationService.ts
│   ├── middleware/            # auth.ts (JWT/RBAC), validate.ts, errorHandler.ts
│   ├── controllers/           # auth, product, comparison, userActivity, admin
│   └── routes/                # api.ts REST router
├── src/
│   ├── assets/images/         # Studio product photography
│   ├── components/            # Navbar, Footer, ProductCard, CompareBar, RatingStars, FeedbackStates
│   ├── context/               # AuthContext, CompareContext, WishlistContext, AppMetaContext, ToastContext
│   ├── layouts/               # MainLayout.tsx
│   ├── pages/                 # Home, Catalog, ProductDetail, Compare, Wishlist, Auth, Dashboard, Admin
│   ├── services/              # api.ts (Axios client with in-memory Bearer token)
│   ├── types/                 # Shared frontend TypeScript interfaces
│   └── utils/                 # Currency, date, availability, and error helpers
├── .env.example
└── package.json
```

---

## Environment Variables

Copy `.env.example` to `.env` (never commit `.env`):

```env
PORT=3000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/smartcart
JWT_SECRET=<generate-a-long-random-string>
ADMIN_EMAIL=
ADMIN_PASSWORD=
ADMIN_NAME=SmartCart Admin
CORS_ORIGIN=
```

Leave `MONGODB_URI` empty to explore SmartCart immediately in Demo Mode.

If `ADMIN_EMAIL` and `ADMIN_PASSWORD` are not set in `.env`, the first time you visit **Sign In → Admin Setup**, you can claim the initial Administrator account once.

---

## Running Locally

```bash
npm install
npm run dev
```

Open **http://localhost:3000** in your browser.

For production builds:

```bash
npm run build
npm run start
```

---

## REST API Reference

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/meta` | Public | Returns storage mode (`mongodb` or `demo`) & sample notice |
| POST | `/api/auth/register` | Public | Register a member account (`user` role) |
| POST | `/api/auth/login` | Public | Authenticate and receive signed JWT |
| POST | `/api/auth/claim-admin` | Public (1-time) | Claim initial Admin account when none exists |
| GET | `/api/auth/me` | Auth | Fetch current signed-in user |
| GET | `/api/categories` | Public | List categories with product counts |
| GET | `/api/products` | Public | Search, filter, and sort catalog products |
| GET | `/api/products/home` | Optional Auth | Homepage categories, trending, top rated, recent & recs |
| GET | `/api/products/:id` | Optional Auth | Product details, reviews, related recs (+ records recently viewed) |
| GET | `/api/products/recommendations` | Optional Auth | Rule-based recommendations with explanations |
| GET | `/api/compare?ids=a,b,c` | Public | Side-by-side comparison matrix for 2–4 products |
| GET/POST/DELETE | `/api/wishlist` | Auth | Manage private per-user wishlist |
| GET/POST | `/api/recently-viewed` | Auth | Per-user recently viewed history |
| GET/POST/PUT/DELETE | `/api/reviews` | Mixed | Read public reviews; auth users create/edit/delete own |
| GET/POST/PUT/DELETE | `/api/admin/*` | Admin | Product CRUD, availability updates, categories, users, reviews |

---

## Deployment Checklist

- **GitHub Pages (Static Frontend Demo)**: Push to `main` to trigger `.github/workflows/deploy.yml`, which builds `dist/` with `base: '/smartcart-ecommerce/'` and deploys it to GitHub Pages (set **Settings → Pages → Source** to **GitHub Actions**). GitHub Pages serves only static frontend assets in **Demo Mode** (browse, search, filter, sort, details, and comparison work client-side; Express API & MongoDB are not hosted on GitHub Pages).
- **MongoDB Atlas**: Create a free M0 cluster, add a database user, allow network access, and paste the connection string into `MONGODB_URI`.
- **Render / Cloud Run**: Set `PORT`, `MONGODB_URI`, `JWT_SECRET`, and `CORS_ORIGIN`, run build command `npm run build` and start command `npm run start`.
- **Frontend-only host (Vercel)**: If splitting frontend & backend later, set Vite `base` / proxy `/api` to your deployed backend URL and configure `CORS_ORIGIN` on the Express server.

---

## Notes on Sample Data & Recommendations

- Starter product prices, specs, and reviews are realistic **sample data** clearly marked in the UI—not live retailer feeds.
- Recommendations use a **transparent rule-based algorithm** (category overlap, brand affinity, price proximity, saved wishlist history, and reviewer rating averages). No AI/ML claims are made.
