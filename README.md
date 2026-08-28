# ShopVibe — Full-Stack E-Commerce Web Application (2 Microservices Without Database)

A modern, responsive, and robust **E-Commerce Web Application** designed with a **2-Microservice Architecture** powered completely by asynchronous JSON file persistence (no MySQL, no MongoDB, no Firebase required).

---

## 🏛️ Architecture Overview

```text
                        ┌─────────────────────────┐
                        │     React Frontend      │
                        │    (Vite + Tailwind)    │
                        │        Port 5173        │
                        └────────────┬────────────┘
                                     │
                    ┌────────────────┴────────────────┐
                    │                                 │
                    ▼                                 ▼
       ┌─────────────────────────┐       ┌─────────────────────────┐
       │   User & Order Service  │       │  Product & Admin Service│
       │    (Node.js / Express)  │◄─────►│   (Node.js / Express)   │
       │        Port 5001        │       │        Port 5002        │
       └────────────┬────────────┘       └────────────┬────────────┘
                    │                                 │
                    ▼                                 ▼
             📁 JSON Files                     📁 JSON Files
             • users.json                      • products.json
             • addresses.json                  • categories.json
             • carts.json
             • orders.json
             • order-items.json
```

---

## 🚀 Quick Start Guide

### 1. Start User & Order Microservice (Port 5001)

```bash
cd user-order-service
npm install
npm run dev
```

* Runs on: `http://localhost:5001`
* Health check: `http://localhost:5001/health`

---

### 2. Start Product & Admin Microservice (Port 5002)

```bash
cd product-admin-service
npm install
npm run dev
```

* Runs on: `http://localhost:5002`
* Health check: `http://localhost:5002/health`

---

### 3. Start React Frontend (Port 5173)

```bash
cd frontend
npm install
npm run dev
```

* Runs on: `http://localhost:5173`

---

## 🔑 Demo Login Credentials

The application is pre-seeded with valid accounts and passwords (hashed with bcrypt):

| Role | Email | Password | Features |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@shopvibe.com` | `admin123` | Full Admin Dashboard, Inventory & Stock Management, Add/Edit/Delete Products & Categories, Order Status Processing. |
| **Customer** | `sarah@example.com` | `password123` | Shopping cart, checkout, saved delivery addresses, order history & live tracker. |
| **Customer 2** | `michael@example.com` | `password123` | Alternate customer profile with sample order history. |

> **Tip**: 1-Click login buttons are available directly on the Login page for instant demo access.

---

## 📁 Repository Structure

```text
ecommerce-project/
├── frontend/                     # React + Vite + Tailwind CSS Frontend (Port 5173)
│   ├── src/
│   │   ├── components/           # Navbar, Footer, ProductCard, ProductFilters, Skeletons, Modals
│   │   ├── context/              # AuthContext, CartContext, WishlistContext, ToastContext
│   │   ├── pages/                # Home, Products, ProductDetails, Categories, Search, Cart, Checkout, Profile, Orders
│   │   │   └── admin/            # AdminDashboard, ManageProducts, ProductForm, ManageCategories, ManageOrders
│   │   ├── services/             # apiClient, authApi, userApi, productApi, cartApi, orderApi, adminApi
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── user-order-service/           # Microservice 1: User & Order Service (Port 5001)
│   ├── src/
│   │   ├── controllers/          # authController, userController, addressController, cartController, orderController
│   │   ├── middleware/           # authMiddleware (JWT), errorHandler
│   │   ├── routes/               # authRoutes, userRoutes, addressRoutes, cartRoutes, orderRoutes
│   │   ├── utils/                # jsonStorage (CRUD abstraction), seedData
│   │   └── server.js
│   ├── data/                     # users.json, addresses.json, carts.json, orders.json, order-items.json
│   ├── .env.example
│   └── package.json
│
├── product-admin-service/        # Microservice 2: Product & Admin Service (Port 5002)
│   ├── src/
│   │   ├── controllers/          # productController, categoryController, adminController
│   │   ├── middleware/           # authMiddleware (JWT), errorHandler
│   │   ├── routes/               # productRoutes, categoryRoutes, adminRoutes
│   │   ├── utils/                # jsonStorage, seedProducts (32+ seeded items across 7 departments)
│   │   └── server.js
│   ├── data/                     # products.json, categories.json
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## 📡 REST API Specifications

### Microservice 1: User & Order Service (`http://localhost:5001/api`)

* **Authentication**:
  * `POST /api/auth/register` — Register a new customer
  * `POST /api/auth/login` — Login & receive JWT token
  * `POST /api/auth/logout` — Invalidate user session
  * `GET  /api/auth/me` — Verify token and get user profile
* **User Profile & Addresses**:
  * `GET    /api/users/profile` — Get profile details
  * `PUT    /api/users/profile` — Update name, phone, password
  * `GET    /api/addresses` — Get user shipping destinations
  * `POST   /api/addresses` — Save new delivery address
  * `PUT    /api/addresses/:id` — Update existing address
  * `DELETE /api/addresses/:id` — Delete address
* **Shopping Cart**:
  * `GET    /api/cart` — Fetch user cart and calculated summary
  * `POST   /api/cart` — Add product item with stock limit checking
  * `PUT    /api/cart/:id` — Update quantity
  * `DELETE /api/cart/:id` — Remove specific item
  * `DELETE /api/cart` — Clear all items
* **Orders**:
  * `POST   /api/orders` — Place order, decrement product stock, clear cart
  * `GET    /api/orders` — List user orders
  * `GET    /api/orders/:id` — Get full order details and order items
  * `PUT    /api/orders/:id/status` — (Admin) Update order status (`Pending`, `Confirmed`, `Packed`, `Shipped`, `Delivered`, `Cancelled`)
  * `GET    /api/orders/admin/all` — (Admin) List all customer orders
  * `GET    /api/orders/admin/stats` — (Admin) Aggregate revenue & order totals

---

### Microservice 2: Product & Admin Service (`http://localhost:5002/api`)

* **Products**:
  * `GET    /api/products` — Search, category, brand, price, rating, inStock filtering, sorting, pagination
  * `GET    /api/products/:id` — Product detail with related category items
  * `POST   /api/products` — (Admin) Create new product
  * `PUT    /api/products/:id` — (Admin) Update product details
  * `DELETE /api/products/:id` — (Admin) Delete product
  * `PUT    /api/products/:id/stock` — Decrement / update live stock
* **Categories**:
  * `GET    /api/categories` — List all categories with product counts
  * `GET    /api/categories/:id` — Get category details
  * `POST   /api/categories` — (Admin) Create category
  * `PUT    /api/categories/:id` — (Admin) Update category
  * `DELETE /api/categories/:id` — (Admin) Delete category
* **Admin**:
  * `GET /api/admin/dashboard` — Cross-service statistics (Revenue, Orders, Products, Low Stock Watchlist)
  * `GET /api/admin/products` — Searchable catalog data table

---

## 💡 Key Design Highlights

1. **Storage Layer Separation**: The `jsonStorage.js` utility encapsulates all I/O operations and provides standard repository methods (`getAll`, `getById`, `findOne`, `create`, `update`, `delete`), making future migration to MySQL or PostgreSQL seamless.
2. **Cross-Service Stock Sync**: When an order is placed on `user-order-service` (Port 5001), it securely decreases the inventory on `product-admin-service` (Port 5002) via HTTP REST communication.
3. **Cart Stock Validation**: The cart dynamically verifies available stock before allowing quantity increases.
4. **Professional UI/UX**: Built with Tailwind CSS, custom badges, filter sidebars, confetti celebrations, empty states, and step-by-step order tracking suitable for a CSE final year project.
