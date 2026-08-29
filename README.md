# ShopVibe — Full-Stack E-Commerce Microservices Platform

A modern, responsive, and robust **E-Commerce Web Application** designed with a **2-Microservice Architecture**, offering dual backend implementations:
1. **Spring Boot 3 + Java 17 + MySQL Database** (Enterprise backend with JPA, Spring Security, JWT, MySQL 8)
2. **Node.js + Express** (Lightweight JSON file persistence backend)
3. **React 18 + Vite + Tailwind CSS** (Modern responsive frontend)

---

## 🏛️ Architecture Overview

```text
                        ┌─────────────────────────┐
                        │     React Frontend      │
                        │    (Vite + Tailwind)    │
                        │        Port 5173        │
                        └────────────┬────────────┘
                                     │
                     ┌───────────────┴───────────────┐
                     │                               │
                     ▼                               ▼
        ┌─────────────────────────┐     ┌─────────────────────────┐
        │   User & Order Service  │     │  Product & Admin Service│
        │    (Spring Boot / Node) │◄───►│   (Spring Boot / Node)  │
        │        Port 5001        │     │        Port 5002        │
        └────────────┬────────────┘     └────────────┬────────────┘
                     │                               │
                     ▼                               ▼
        ┌─────────────────────────────────────────────────────────┐
        │                     MySQL Database                      │
        │                      (Port 3306)                        │
        │  • users, addresses, carts, cart_items, orders, items   │
        │  • categories, products                                 │
        └─────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start Guide (Spring Boot + MySQL)

### Prerequisites
* **Java 17+** (`java -version`)
* **Maven 3.9+** (`mvn -version`)
* **MySQL 8.0+** running on `localhost:3306`

### 1. Setup MySQL Database
Run the setup and seed scripts located in `database/` using MySQL Workbench, CLI, or phpMyAdmin:
```bash
mysql -u root -p < database/setup.sql
mysql -u root -p shopvibe_db < database/schema.sql
mysql -u root -p shopvibe_db < database/seed_data.sql
```
*(Alternatively, Spring Boot Hibernate `ddl-auto=update` and Data Initializers will automatically generate tables and seed initial data on first launch)*.

---

### 2. Run Spring Boot Microservices

#### Option A: Build and Run Both from `springboot-backend/`
```bash
cd springboot-backend
mvn clean compile
```

#### Start User & Order Microservice (Port 5001):
```bash
cd springboot-backend/user-order-service
mvn spring-boot:run
```
* **Base URL**: `http://localhost:5001`
* **Health Check**: `http://localhost:5001/health`

#### Start Product & Admin Microservice (Port 5002):
```bash
cd springboot-backend/product-admin-service
mvn spring-boot:run
```
* **Base URL**: `http://localhost:5002`
* **Health Check**: `http://localhost:5002/health`

---

### 3. Start React Frontend (Port 5173)

```bash
cd frontend
npm install
npm run dev
```

* Open browser at: `http://localhost:5173`

---

## 🔑 Demo Login Credentials

The application is pre-seeded with valid accounts and passwords (hashed with BCrypt):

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
├── database/                         # MySQL Scripts
│   ├── setup.sql                     # Database creation
│   ├── schema.sql                    # Full DDL for all tables
│   └── seed_data.sql                 # Sample products, categories, users, orders
│
├── springboot-backend/               # Spring Boot 3 + MySQL Backend
│   ├── pom.xml                       # Aggregator root POM
│   ├── user-order-service/           # User & Order Service (Port 5001)
│   │   ├── pom.xml
│   │   └── src/main/
│   │       ├── java/com/shopvibe/userorder/
│   │       │   ├── config/           # SecurityConfig, CorsConfig, JwtFilter
│   │       │   ├── controller/       # Auth, User, Address, Cart, Order, Health
│   │       │   ├── entity/           # User, Address, Cart, CartItem, Order, OrderItem
│   │       │   ├── repository/       # JPA Repositories
│   │       │   ├── service/          # Business logic & Cross-Service Stock Sync
│   │       │   └── init/             # DataInitializer (Auto-seeds demo users)
│   │       └── resources/application.properties
│   │
│   └── product-admin-service/        # Product & Admin Service (Port 5002)
│       ├── pom.xml
│       └── src/main/
│           ├── java/com/shopvibe/productadmin/
│           │   ├── config/           # SecurityConfig, CorsConfig, JwtFilter
│           │   ├── controller/       # Product, Category, Admin, Health
│           │   ├── entity/           # Product, Category
│           │   ├── repository/       # JPA Repositories
│           │   ├── service/          # Search, Filtering, Stock, Dashboard
│           │   └── init/             # ProductDataInitializer (Auto-seeds catalog)
│           └── resources/application.properties
│
├── frontend/                         # React + Vite + Tailwind CSS (Port 5173)
│   ├── src/
│   │   ├── components/               # Navbar, ProductCard, ProductFilters, Modals
│   │   ├── context/                  # AuthContext, CartContext, WishlistContext
│   │   ├── pages/                    # Home, Products, Cart, Checkout, Profile, Orders
│   │   │   └── admin/                # AdminDashboard, ManageProducts, ManageOrders
│   │   └── services/                 # apiClient, authApi, userApi, productApi, cartApi, orderApi
│   └── package.json
│
├── user-order-service/               # Node.js User & Order Service (Port 5001 alternative)
├── product-admin-service/            # Node.js Product & Admin Service (Port 5002 alternative)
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
