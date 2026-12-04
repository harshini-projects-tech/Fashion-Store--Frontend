# Atelier Véra — Fashion Store Frontend

A responsive, modern fashion storefront built with **HTML5, CSS3, and vanilla JavaScript** (zero build tools or backend required). All state—user accounts, active sessions, catalog products, and per-user wishlists—persists locally in the browser via `localStorage`.

**Live Demo:** [https://fashionstore-five-jet.vercel.app/](https://fashionstore-five-jet.vercel.app/)

## Features

- **Authentication (Login / Signup / Logout)**
  - Account registration with validation (email format, password length, duplicate check, confirm password).
  - Sign-in with show/hide password toggle and a **1-Click Demo Stylist** account (`demo@ateliervera.com` / `fashion123`).
  - Session persistence across refreshes and clean logout.
- **Product CRUD**
  - **Create:** Publish new garments via the **Add Product** modal (title, category, price, brand, material, stock, rating, badge, sizes, colorway, image URL with automatic SVG studio fallback, description).
  - **Read:** Responsive editorial grid + **Quick View** detail modal with full product specs.
  - **Update:** Edit any product in place.
  - **Delete:** Delete products with a confirmation dialog (also cleans up wishlists) plus a **Reset defaults** catalog restore option.
- **Live Search**
  - Instant search across product titles, categories, brands, materials, colorways, badges, and descriptions.
- **Multi-Criteria Filtering & Sorting**
  - Filter by category (`All`, `Outerwear`, `Dresses`, `Knitwear`, `Trousers`, `Accessories`), price tier (`Under $150`, `$150 – $300`, `$300+`), or **Saved Only**.
  - Sort by Featured, Newest, Price (Low to High / High to Low), Rating (High to Low / Low to High), or Name (A–Z).
- **Per-User Wishlist**
  - Save/unsave items from product cards or Quick View.
  - Slide-over **Wishlist Drawer** with saved count badge, estimated total, quick view, item removal, and clear wishlist.

## Project Structure

```text
fashion-store/
├── index.html          # Semantic storefront markup, modals, and wishlist drawer
├── css/
│   └── styles.css      # Editorial design system and responsive layout
├── js/
│   ├── data.js         # Initial fashion catalog, categories, and SVG fallback generator
│   ├── storage.js      # localStorage persistence for users, session, products, wishlists
│   └── app.js          # UI state, auth, CRUD, search/filter pipeline, and wishlist logic
├── .gitignore
└── README.md
```

## Getting Started

1. **Run locally**
   - Open `index.html` directly in any browser, **or**
   - Serve with any static server (e.g. `npx serve .` or VS Code Live Server).
2. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Atelier Véra fashion store frontend"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

## Demo Credentials

- **Email:** `demo@ateliervera.com`
- **Password:** `fashion123`
