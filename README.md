# Lynxes — Quite Good Shopping (MERN Stack Demo)

A full-stack **Flipkart-inspired** e-commerce demo built with **MongoDB (Mongoose), Express.js, React 19 (Vite), and Node.js**, branded with the **Lynxes** logo (`#88292C` crimson + gold accents).

## Features
- **Flipkart-style UI & UX**: Sticky crimson navbar with live autosuggest search, delivery pincode selector, horizontal category bar, hero banner carousel, ticking Deals of the Day countdown, assured badges, green rating pills, 2-column Cart & Accordion Checkout.
- **Full REST API**: JWT authentication (`bcryptjs`), wishlist & addresses, filtered/sorted product search, verified product reviews, server-side coupon validation (`LYNXES10`, `QUITEGOOD`, `FIRSTORDER`), order tracking timeline, **LynxCoins** rewards, and Seller/Admin CRUD dashboard.
- **Zero-Config Dual-Mode Database**: Uses real **MongoDB via Mongoose** whenever `MONGO_URI` is running/configured. If MongoDB is not installed locally, it automatically falls back to a **persistent local JSON store** (`server/data/db.json`) so the demo runs out of the box!

## Quick Start

```bash
cd lynxes
npm run dev
```

- **Frontend (React + Vite)**: http://localhost:5173
- **Backend API (Express)**: http://localhost:5000/api/health

### Demo Accounts
| Role | Email | Password |
| :--- | :--- | :--- |
| Shopper | `demo@lynxes.in` | `lynxes123` |
| Admin / Seller | `admin@lynxes.in` | `admin123` |

### Promo Coupons
- `LYNXES10` — 10% off up to ₹3,000 (min ₹999)
- `QUITEGOOD` — Flat ₹500 off (min ₹2,499)
- `FIRSTORDER` — 15% off up to ₹2,000 (min ₹499)

### Connecting Real MongoDB (Optional)
Copy `.env.example` to `.env` and set your local or MongoDB Atlas connection string:
```env
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/lynxes
```
On startup, Lynxes automatically detects MongoDB and seeds the 25 products + demo accounts into it.

## Master Prompt
See [`MASTER_PROMPT.md`](./MASTER_PROMPT.md) for the reusable prompt to recreate or extend Lynxes.
