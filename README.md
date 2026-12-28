# THREAD & CO. — Full-Stack E-Commerce Web Application

A functional, full-stack clothing and lifestyle e-commerce store built for an internship project using the MERN stack (MongoDB, Express.js, React with Vite, and Node.js).

Users can register, log in, browse/search/filter/sort products, manage a persistent server-backed shopping cart, place simulated Cash on Delivery orders, and view order history. Administrators have a separate protected console to view store stats, manage products, and update order statuses.

---

## Tech Stack

**Frontend** (`frontend/`)
- React 18 + Vite (JavaScript)
- Plain CSS with CSS custom properties (`src/index.css`)
- React Router DOM v6
- Axios (with JWT request interceptor & 401 handler)
- React Context API (`AuthContext`, `CartContext`)
- Lucide React (icons)
- React Hot Toast (notifications)

**Backend** (`backend/`)
- Node.js + Express.js (CommonJS)
- MongoDB + Mongoose
- JWT (`jsonwebtoken`) authentication
- Password hashing with `bcryptjs`
- `express-validator` request validation
- `cors` and `dotenv`

---

## Project Structure

```text
e-commerce/
├── frontend/
│   ├── public/images/       # Local product studio images + SVG fallback
│   ├── src/
│   │   ├── admin/           # AdminLayout, AdminDashboard, AdminProducts, AdminOrders
│   │   ├── components/      # Navbar, Footer, ProductCard, Loader, ProtectedRoute
│   │   ├── context/         # AuthContext, CartContext
│   │   ├── hooks/           # useDebounce
│   │   ├── pages/           # Home, Products, ProductDetail, Auth, Cart, Checkout, Orders
│   │   ├── services/        # Axios instance + auth/product/cart/order/admin API modules
│   │   ├── utils/           # INR currency formatter, date formatter, status badges
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── config/db.js         # Mongoose connection helper
│   ├── controllers/         # Auth, Product, Cart, Order, Admin controllers
│   ├── middleware/          # Auth (protect/adminOnly), validate, error handler
│   ├── models/              # User, Product, Cart, Order schemas
│   ├── routes/              # REST route modules mounted under /api
│   ├── seed/seed.js         # Idempotent product + dev admin seed script
│   ├── utils/generateToken.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ (tested with Node v24.15.0)
- **npm** v9+
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/ecommerce`) or a MongoDB Atlas connection string

---

## Setup & Installation

### 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

On Windows PowerShell:
```powershell
Copy-Item .env.example .env
```

Edit `backend/.env` and set your real values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ecommerce
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@threadandco.local
ADMIN_PASSWORD=your_dev_admin_password
```

### 2. Seed the database

Make sure MongoDB is running, then run:

```bash
npm run seed
```

This idempotently inserts **13 clothing & lifestyle products** (across Men, Women, Accessories, and Footwear) and creates/updates the development admin account using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `backend/.env`.

To wipe existing products and re-seed fresh:

```bash
npm run seed:reset
```

### 3. Start the backend server

```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

The API will run at `http://localhost:5000`. Verify with `GET http://localhost:5000/api/health`.

### 4. Frontend setup

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
```

On Windows PowerShell:
```powershell
Copy-Item .env.example .env
```

Ensure `frontend/.env` points to your backend API:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite development server:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

To create a production build:

```bash
npm run build
```

---

## Admin Account Setup

Admin accounts are **never** created through public registration (the backend ignores any `role` field sent from the client).

To sign in as admin during development:
1. Set `ADMIN_EMAIL` and a non-placeholder `ADMIN_PASSWORD` in `backend/.env`.
2. Run `npm run seed` inside `backend/`.
3. Log in on `/login` with those exact credentials — you will be redirected to `/admin`.

---

## Authentication & Security Notes

- **JWT Storage Trade-off**: For simplicity in this internship demo, the frontend stores the JWT in `localStorage` and attaches it via an Axios request interceptor (`Authorization: Bearer <token>`). On page refresh, `AuthContext` calls `GET /api/auth/me` to verify the token with the server and hydrate the user session. If the token expires or is invalid (401), it is cleared automatically.
  - *Production note*: In a production app, `httpOnly`, `Secure`, `SameSite` cookies should be used instead of `localStorage` to protect tokens from XSS attacks.
- **Passwords**: Hashed with `bcryptjs` (salt rounds: 10) before saving in MongoDB. The `password` field has `select: false` on the Mongoose schema so it is never returned in queries.
- **Role Authorization**: Every protected route verifies the JWT and loads the current user document from MongoDB. Admin routes independently enforce `req.user.role === 'admin'` on the backend.
- **Order Isolation**: `GET /api/orders/:id` verifies that the requester is either the order owner or an admin (otherwise returns `403`).
- **Centralized Error Handling**: Consistent JSON responses (`{ "success": false, "message": "..." }`) with proper HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`) and no leaked stack traces.

---

## Order Processing & Stock Concurrency

During checkout (`POST /api/orders`):
1. Loads the authenticated user's cart from MongoDB.
2. Rejects empty carts or missing products.
3. For each cart item, performs an **atomic conditional decrement**:
   ```js
   Product.findOneAndUpdate(
     { _id: item.product, stock: { $gte: item.quantity } },
     { $inc: { stock: -item.quantity } },
     { new: true }
   );
   ```
   This prevents overselling under concurrent requests on both standalone local MongoDB instances and replica sets (without requiring replica-set-only configuration).
4. If any later item fails stock validation or order creation throws, previously decremented item quantities are rolled back automatically.
5. Calculates `totalAmount` exclusively from current server-side product prices (ignoring any price or total sent by the client) and saves snapshots of product `name`, `image`, and `price`.
6. Clears the user's cart **only after** order creation succeeds.
7. Cancelling an order from the admin panel restores inventory once and prevents reopening cancelled orders.
8. Payment is labeled **Cash on Delivery (Simulated)** — no real payment gateway is connected.

---

## REST API Reference

Base URL: `http://localhost:5000/api`

### Health
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/health` | Public | API health check |

### Authentication
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register a new customer account |
| POST | `/api/auth/login` | Public | Authenticate user and receive JWT |
| GET | `/api/auth/me` | Authenticated | Return current authenticated user |

### Products
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/products` | Public | List products (supports `search`, `category`, `minPrice`, `maxPrice`, `sort`, `featured`, `limit`) |
| GET | `/api/products/:id` | Public | Get single product details |
| POST | `/api/products` | Admin | Create a new product |
| PUT | `/api/products/:id` | Admin | Update an existing product |
| DELETE | `/api/products/:id` | Admin | Delete a product |

### Cart
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/cart` | Authenticated | Fetch user's cart with server-calculated totals |
| POST | `/api/cart/items` | Authenticated | Add product to cart (`productId`, `quantity`) |
| PATCH | `/api/cart/items/:productId` | Authenticated | Update quantity for a cart item |
| DELETE | `/api/cart/items/:productId` | Authenticated | Remove a product from cart |

### Orders
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/orders` | Authenticated | Place order from cart with `shippingAddress` |
| GET | `/api/orders/my-orders` | Authenticated | List orders for the logged-in user |
| GET | `/api/orders/:id` | Owner or Admin | View a specific order |

### Admin
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/admin/stats` | Admin | Total products, orders, users, low-stock count, revenue, recent orders |
| GET | `/api/admin/orders` | Admin | List all orders (optional `?status=` filter) |
| PATCH | `/api/admin/orders/:id/status` | Admin | Update order status (`Pending`, `Processing`, `Shipped`, `Delivered`, `Cancelled`) |

---

## Known Limitations

- **Simulated payment only**: Cash on Delivery (Simulated) is used; no real payment gateway integration (Razorpay/Stripe).
- **Image URLs/paths instead of file uploads**: Admin product creation accepts an image URL or local `/images/...` path rather than multipart image uploads.
- **No pagination yet**: Catalog and admin tables fetch the full collection (suitable for small/medium catalogs).
- **Single currency**: All prices are displayed in Indian Rupees (`₹` / INR).
- **LocalStorage JWT**: Simple for demo purposes; production apps should migrate to `httpOnly` cookies.

---

## Testing Checklist

- [x] Backend health check (`GET /api/health`)
- [x] Register validation (invalid email, short password, password mismatch, duplicate email `409`, role escalation blocked)
- [x] Login (wrong credentials `401`, valid user/admin `200`) and `/api/auth/me` token verification
- [x] Product listing, search, category filter, price range validation, sorting, invalid/missing ObjectId handling
- [x] Admin product CRUD & RBAC (`403` for normal users, negative price/stock rejected)
- [x] Cart persistence & over-stock quantity protection
- [x] Order creation (empty cart blocked, server-side total enforced, stock decremented, cart cleared, cross-user order access blocked `403`)
- [x] Admin stats, order listing, status transitions, stock restoration on `Cancelled`, reopen blocked
- [x] Frontend production build (`vite build`)
- [ ] Manual browser walkthrough (desktop, tablet, mobile responsive viewports)
