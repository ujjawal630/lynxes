# Master Prompt — Build "Lynxes" (Flipkart-Style MERN Stack E-Commerce App)

Copy and paste the prompt below into any AI coding assistant (along with your uploaded **Lynxes** logo image) to generate or extend a full Flipkart-style e-commerce application branded as **Lynxes**:

---

```text
Act as a Senior Full-Stack MERN Architect & UI/UX Designer.

Build a complete, production-style Flipkart-inspired e-commerce web application named **Lynxes** with the tagline **"QUITE GOOD"**, using the attached Lynxes shield logo (crimson lynx emblem inside a geometric shield with the wordmark "LYNXES" and tagline "QUITE GOOD").

### 1. Brand Identity & Design System
- Brand Name: **Lynxes**
- Tagline: **QUITE GOOD**
- Logo Usage:
  - Header Navbar: White monochrome lynx shield emblem + bold tracked "LYNXES" wordmark + warm gold "QUITE GOOD" subtext.
  - Auth Modal (split-pane): Full original crimson logo centered on a crisp white card inside the crimson brand panel.
  - Footer: Full white-on-dark lockup.
  - Favicon & "Lynxes Assured" badges: Cropped lynx shield mark.
- Color Palette:
  - Primary Brand Crimson: `#88292C` (dark `#631B1D`, deep `#3D1012`, soft tint `#FDF2F2`)
  - Secondary Gold / Amber Accent: `#F59E0B` (for flash sale tags, primary hero CTAs, and LynxCoins rewards)
  - Buy Now Action Orange: `#EA580C`
  - Trust / Discount Green: `#16803C`
  - Marketplace Canvas: `#F1F3F6` with crisp `#FFFFFF` rounded section cards and soft shadows.
- Typography: `Outfit` for headings/brand wordmark, `Inter` for clean readable body and pricing.

### 2. Tech Stack (MERN)
- **MongoDB + Mongoose**: Schemas for `User` (with embedded `addresses`, `wishlist`, `lynxCoins`, `role`), `Product` (with text indexes, `variants`, `specs`, `highlights`, `reviews`, `assured`, `flashDeal`), `Cart` (synced per user), and `Order` (immutable item snapshot, pricing breakdown, coupon discount, delivery status timeline).
- **Express.js + Node.js (ES Modules)**: Clean REST API with JWT authentication (`Authorization: Bearer`), `bcryptjs` password hashing, role-based admin middleware, CORS, and optional zero-config local JSON fallback if `MONGO_URI` is omitted.
- **React 19 + Vite + React Router 7 + Lucide Icons**: Fast SPA with Context API (`AuthContext`, `CartContext`, `ToastContext`), skeleton loading states, responsive mobile-first layouts, and lazy-loaded product photography.

### 3. Required Pages & Flipkart-Style Features
1. **Global Sticky Header & Subnav**:
   - Lynxes logo lockup, global search bar with live debounced autosuggest dropdown (thumbnail + category + price), Login / Account hover menu (Orders, Wishlist, LynxCoins balance, Admin link), Deals shortcut, Cart icon with live badge counter, and editable Delivery Pincode strip.
2. **Home Page (`/`)**:
   - Horizontal scrollable Category Icon Bar (Mobiles, Laptops, Electronics, Fashion, Footwear, Watches, Home & Living, Beauty & Scents).
   - Auto-sliding Hero Carousel with featured floating product cards.
   - "Deals of the Day" horizontal shelf with live ticking countdown timer.
   - 4-column Trust Promise strip (Lynxes Assured, Free Fast Delivery, 7-Day Replacement, LynxCoins Rewards).
   - Curated category shelves and 3 promotional banner tiles.
3. **Product Listing Page (`/products`)**:
   - Sticky left filter sidebar (Category, Max Price, Minimum Rating, Lynxes Assured, Flash Deals, Multi-select Brands).
   - Sort tab bar (Popularity, Price Low→High, Price High→Low, Top Rated, Discount).
   - Removable active filter chips and empty-state reset screen.
4. **Product Detail Page (`/product/:id`)**:
   - Sticky left gallery with thumbnail switcher + large "Add to Cart" and "Buy Now" CTAs.
   - Brand, rating pill, Lynxes Assured badge, price/MRP/% off, available bank/coupon offers.
   - Interactive Color & Size variant chips, Pincode delivery estimator, Highlights bullets, Specifications table, and verified Customer Reviews with live review submission form.
   - Related products carousel.
5. **Shopping Cart Page (`/cart`)**:
   - 2-column Flipkart layout with quantity steppers, Remove action, Coupon code validator (`LYNXES10`, `QUITEGOOD`, `FIRSTORDER`), Price Details breakdown, Free Delivery threshold, and total savings highlight.
6. **Step-by-Step Checkout (`/checkout`)**:
   - Accordion flow: (1) Login confirmation → (2) Delivery Address selection + Add New Address form → (3) Payment options (UPI, Credit/Debit Card, Net Banking, Cash on Delivery).
   - Places order via backend API, clears cart, and awards LynxCoins (1 coin per ₹100 spent).
7. **Orders & Wishlist (`/orders`)**:
   - Visual order tracking timeline (`Confirmed → Shipped → Out for Delivery → Delivered`) + saved Wishlist grid tab.
8. **Seller / Admin Dashboard (`/admin`)**:
   - KPI summary cards (Active Products, Total Orders, GMV Revenue), Add/Delete Product manager, and Order Status dropdown updater.

### 4. Backend API Endpoints
- `GET /api/health`
- `POST /api/auth/register` | `POST /api/auth/login` | `GET /api/auth/me`
- `POST /api/auth/addresses` | `POST /api/auth/wishlist/:productId`
- `GET /api/products/meta` | `GET /api/products/suggestions?q=`
- `GET /api/products` (filters: `q`, `category`, `brand`, `minPrice`, `maxPrice`, `minRating`, `assured`, `flashDeal`, `sort`, `page`, `limit`)
- `GET /api/products/:id` | `POST /api/products/:id/reviews`
- `POST /api/products` | `PUT /api/products/:id` | `DELETE /api/products/:id` (admin)
- `GET /api/cart` | `POST /api/cart/sync`
- `POST /api/orders/validate-coupon` | `GET /api/orders` | `POST /api/orders` | `PATCH /api/orders/:id/status` (admin)

### 5. Deliverables & Quality Bar
- Seed 24+ realistic products across 8 categories with working product images (INR ₹ pricing) plus demo user (`demo@lynxes.in` / `lynxes123`) and admin (`admin@lynxes.in` / `admin123`).
- Responsive across desktop, tablet, and mobile viewports with zero broken images or console errors.
- Clean `.env.example`, README with setup instructions, and single-command startup (`npm run dev`).
```
