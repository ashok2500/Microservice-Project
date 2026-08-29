-- ==============================================================================
-- ShopVibe E-Commerce Database Seed Data
-- MySQL 8.0+
-- ==============================================================================

USE shopvibe_db;

-- 1. Insert Initial Users
INSERT INTO users (id, name, email, password_hash, phone, role, created_at, updated_at) VALUES
('usr_admin_01', 'Alex Rivera (Admin)', 'admin@shopvibe.com', '$2a$10$bT0C2.Ufi9FP7UtUTNBaReCtFh2t0hvM3adowkmdYS80GiShUA0xO', '+1 (555) 019-2834', 'ADMIN', '2025-01-01 10:00:00', '2025-01-01 10:00:00'),
('usr_cust_01', 'Sarah Johnson', 'sarah@example.com', '$2a$10$bT0C2.Ufi9FP7UtUTNBaRelLMsyzJ/6GKSbL6oRFrzlUGt/mfGkiG', '+1 (555) 123-4567', 'CUSTOMER', '2025-01-05 12:30:00', '2025-01-05 12:30:00'),
('usr_cust_02', 'Michael Chang', 'michael@example.com', '$2a$10$bT0C2.Ufi9FP7UtUTNBaRelLMsyzJ/6GKSbL6oRFrzlUGt/mfGkiG', '+1 (555) 234-5678', 'CUSTOMER', '2025-01-08 14:15:00', '2025-01-08 14:15:00'),
('usr_cust_03', 'Emma Watson', 'emma@example.com', '$2a$10$bT0C2.Ufi9FP7UtUTNBaRelLMsyzJ/6GKSbL6oRFrzlUGt/mfGkiG', '+1 (555) 345-6789', 'CUSTOMER', '2025-01-12 09:45:00', '2025-01-12 09:45:00'),
('usr_cust_04', 'David Miller', 'david@example.com', '$2a$10$bT0C2.Ufi9FP7UtUTNBaRelLMsyzJ/6GKSbL6oRFrzlUGt/mfGkiG', '+1 (555) 456-7890', 'CUSTOMER', '2025-01-15 16:20:00', '2025-01-15 16:20:00'),
('usr_cust_05', 'Olivia Martinez', 'olivia@example.com', '$2a$10$bT0C2.Ufi9FP7UtUTNBaRelLMsyzJ/6GKSbL6oRFrzlUGt/mfGkiG', '+1 (555) 567-8901', 'CUSTOMER', '2025-01-20 11:10:00', '2025-01-20 11:10:00')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 2. Insert Addresses
INSERT INTO addresses (id, user_id, full_name, phone, street, city, state, pincode, is_default, created_at, updated_at) VALUES
('addr_01', 'usr_cust_01', 'Sarah Johnson', '+1 (555) 123-4567', '742 Evergreen Terrace', 'Springfield', 'Oregon', '97477', TRUE, '2025-01-05 12:35:00', '2025-01-05 12:35:00'),
('addr_02', 'usr_cust_02', 'Michael Chang', '+1 (555) 234-5678', '120 Broadway Ave, Suite 400', 'New York', 'New York', '10005', TRUE, '2025-01-08 14:20:00', '2025-01-08 14:20:00'),
('addr_03', 'usr_cust_03', 'Emma Watson', '+1 (555) 345-6789', '55 Ocean Boulevard', 'Santa Monica', 'California', '90401', TRUE, '2025-01-12 09:50:00', '2025-01-12 09:50:00')
ON DUPLICATE KEY UPDATE full_name=VALUES(full_name);

-- 3. Insert Categories
INSERT INTO categories (id, name, slug, description, image, created_at, updated_at) VALUES
('cat_electronics', 'Electronics & Gadgets', 'electronics', 'High performance laptops, smartphones, noise-cancelling audio & smart tech.', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80', '2025-01-01 00:00:00', '2025-01-01 00:00:00'),
('cat_fashion', 'Fashion & Apparel', 'fashion', 'Premium everyday streetwear, denim jackets, tees & modern minimalist apparel.', 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=800&auto=format&fit=crop&q=80', '2025-01-01 00:00:00', '2025-01-01 00:00:00'),
('cat_footwear', 'Footwear & Sneakers', 'footwear', 'Performance running shoes, lifestyle sneakers and outdoor footwear.', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80', '2025-01-01 00:00:00', '2025-01-01 00:00:00'),
('cat_home', 'Home & Kitchen', 'home-kitchen', 'Aesthetic home decor, smart kitchen appliances, barista-grade coffee makers.', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&auto=format&fit=crop&q=80', '2025-01-01 00:00:00', '2025-01-01 00:00:00'),
('cat_beauty', 'Beauty & Skincare', 'beauty-skincare', 'Dermatologist-formulated serums, organic skincare, grooming & luxury fragrances.', 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80', '2025-01-01 00:00:00', '2025-01-01 00:00:00'),
('cat_sports', 'Sports & Outdoors', 'sports-outdoors', 'Pro workout gear, ergonomic yoga accessories, smart fitness trackers & hydration.', 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80', '2025-01-01 00:00:00', '2025-01-01 00:00:00'),
('cat_accessories', 'Watches & Accessories', 'watches-accessories', 'Precision luxury watches, polarized sunglasses, leather wallets & bags.', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80', '2025-01-01 00:00:00', '2025-01-01 00:00:00')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 4. Insert Products
INSERT INTO products (id, name, description, price, discount_price, category_id, category_name, brand, image, stock, rating, review_count, created_at, updated_at) VALUES
('prod_01', 'Sony WH-1000XM5 Noise Canceling Headphones', 'Industry-leading noise cancellation with two processors and 8 microphones. Ultra-comfortable lightweight design with 30-hour battery life.', 34990.00, 29990.00, 'cat_electronics', 'Electronics & Gadgets', 'Sony', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80', 24, 4.80, 412, '2025-01-01 10:00:00', '2025-01-01 10:00:00'),
('prod_02', 'Apple MacBook Pro 14" M3 Pro', 'Supercharged by M3 Pro with 12-core CPU and 18-core GPU. Stunning Liquid Retina XDR display and up to 18 hours of battery life.', 199900.00, 184900.00, 'cat_electronics', 'Electronics & Gadgets', 'Apple', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80', 12, 4.90, 238, '2025-01-02 11:00:00', '2025-01-02 11:00:00'),
('prod_03', 'Logitech MX Master 3S Wireless Mouse', 'Quiet clicks and 8K DPI track-on-glass sensor. Ergonomic hand-sculpted design with ultra-fast MagSpeed electromagnetic scrolling.', 9995.00, 7995.00, 'cat_electronics', 'Electronics & Gadgets', 'Logitech', 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=80', 45, 4.70, 890, '2025-01-03 09:00:00', '2025-01-03 09:00:00'),
('prod_04', 'Apple iPad Air 11-inch M2', 'Incredible performance with M2 chip, Liquid Retina display, landscape front camera, and ultra-fast Wi-Fi 6E connectivity.', 59900.00, 54900.00, 'cat_electronics', 'Electronics & Gadgets', 'Apple', 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&auto=format&fit=crop&q=80', 18, 4.80, 310, '2025-01-04 14:30:00', '2025-01-04 14:30:00'),
('prod_05', 'Bose QuietComfort Ultra Earbuds', 'World-class noise cancellation, breakthrough spatialized audio, and CustomTune technology for sound shaped to you.', 25900.00, 21900.00, 'cat_electronics', 'Electronics & Gadgets', 'Bose', 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80', 30, 4.60, 175, '2025-01-05 16:00:00', '2025-01-05 16:00:00'),
('prod_06', 'Levi\'s Vintage Fit Trucker Denim Jacket', 'Iconic authentic silhouette crafted from 100% heavyweight cotton denim. Classic button flap chest pockets with timeless copper hardware.', 6999.00, 4899.00, 'cat_fashion', 'Fashion & Apparel', 'Levi\'s', 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&auto=format&fit=crop&q=80', 35, 4.70, 520, '2025-01-06 10:00:00', '2025-01-06 10:00:00'),
('prod_07', 'Ralph Lauren Slim-Fit Oxford Shirt', 'Pure yarn-dyed cotton weave featuring signature embroidered pony on the left chest with tailored button-down collar.', 8500.00, 6800.00, 'cat_fashion', 'Fashion & Apparel', 'Ralph Lauren', 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80', 28, 4.60, 310, '2025-01-07 12:00:00', '2025-01-07 12:00:00'),
('prod_08', 'Nike Air Force 1 \'07 Triple White', 'The radiance lives on in the Nike Air Force 1 \'07, the b-ball icon that puts a fresh spin on what you know best: crisp leather and clean lines.', 8195.00, 7495.00, 'cat_footwear', 'Footwear & Sneakers', 'Nike', 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&auto=format&fit=crop&q=80', 50, 4.90, 1420, '2025-01-08 15:00:00', '2025-01-08 15:00:00'),
('prod_09', 'Adidas Ultraboost Light Running Shoes', 'Experience epic energy return with the lightest Ultraboost ever made. BOOST midsole and Continental rubber outsole.', 18999.00, 14999.00, 'cat_footwear', 'Footwear & Sneakers', 'Adidas', 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&auto=format&fit=crop&q=80', 22, 4.80, 680, '2025-01-09 11:30:00', '2025-01-09 11:30:00'),
('prod_10', 'De\'Longhi Dedica Deluxe Espresso Machine', 'Compact 15-bar pump espresso and cappuccino maker. Brew rich espresso drinks with adjustable milk frother steam wand.', 24999.00, 19999.00, 'cat_home', 'Home & Kitchen', 'De\'Longhi', 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80', 14, 4.70, 290, '2025-01-10 13:00:00', '2025-01-10 13:00:00'),
('prod_11', 'Dyson V12 Detect Slim Cordless Vacuum', 'Laser reveals microscopic dust. Intelligently optimizes suction and run time with piezo sensor and LCD screen.', 55900.00, 47900.00, 'cat_home', 'Home & Kitchen', 'Dyson', 'https://images.unsplash.com/photo-1558317374-067fb5f30001?w=800&auto=format&fit=crop&q=80', 8, 4.90, 185, '2025-01-11 16:30:00', '2025-01-11 16:30:00'),
('prod_12', 'Estee Lauder Advanced Night Repair Serum', 'Deep-penetrating face serum that significantly reduces the look of multiple signs of aging caused by modern life.', 10500.00, 8900.00, 'cat_beauty', 'Beauty & Skincare', 'Estee Lauder', 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&auto=format&fit=crop&q=80', 40, 4.80, 740, '2025-01-12 14:00:00', '2025-01-12 14:00:00'),
('prod_13', 'Garmin Forerunner 965 GPS Smartwatch', 'Bright AMOLED touchscreen display with lightweight titanium bezel and advanced training metrics for marathon runners.', 67490.00, 59990.00, 'cat_sports', 'Sports & Outdoors', 'Garmin', 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=800&auto=format&fit=crop&q=80', 15, 4.90, 210, '2025-01-13 17:00:00', '2025-01-13 17:00:00'),
('prod_14', 'Seiko Presage Cocktail Time Automatic Watch', 'Elegant textured sunburst dial with box-shaped Hardlex crystal, exhibition case back, and 41-hour power reserve movement.', 38500.00, 32900.00, 'cat_accessories', 'Watches & Accessories', 'Seiko', 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80', 16, 4.80, 340, '2025-01-14 10:30:00', '2025-01-14 10:30:00'),
('prod_15', 'Ray-Ban Classic Polarized Aviator Sunglasses', 'Timeless teardrop shape crafted with gold metal frames and crystal polarized green classic G-15 high clarity lenses.', 11990.00, 9590.00, 'cat_accessories', 'Watches & Accessories', 'Ray-Ban', 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80', 38, 4.70, 960, '2025-01-15 15:00:00', '2025-01-15 15:00:00')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 5. Insert Orders
INSERT INTO orders (id, user_id, customer_name, customer_email, customer_phone, shipping_street, shipping_city, shipping_state, shipping_pincode, payment_method, payment_status, order_status, subtotal, discount, delivery_charge, total_amount, created_at, updated_at) VALUES
('ord_1001', 'usr_cust_01', 'Sarah Johnson', 'sarah@example.com', '+1 (555) 123-4567', '742 Evergreen Terrace', 'Springfield', 'Oregon', '97477', 'Mock Online Payment (UPI / Card)', 'Paid', 'Delivered', 34990.00, 3499.00, 0.00, 31491.00, '2025-01-15 14:20:00', '2025-01-18 16:00:00'),
('ord_1002', 'usr_cust_02', 'Michael Chang', 'michael@example.com', '+1 (555) 234-5678', '120 Broadway Ave, Suite 400', 'New York', 'New York', '10005', 'Cash on Delivery', 'Pending', 'Shipped', 18999.00, 1899.00, 0.00, 17100.00, '2025-01-22 09:30:00', '2025-01-23 11:00:00'),
('ord_1003', 'usr_cust_03', 'Emma Watson', 'emma@example.com', '+1 (555) 345-6789', '55 Ocean Boulevard', 'Santa Monica', 'California', '90401', 'Mock Online Payment (UPI / Card)', 'Paid', 'Confirmed', 8195.00, 819.00, 0.00, 7376.00, '2025-01-25 17:45:00', '2025-01-25 18:00:00')
ON DUPLICATE KEY UPDATE customer_name=VALUES(customer_name);

-- 6. Insert Order Items
INSERT INTO order_items (id, order_id, product_id, product_name, brand, image, price, quantity, total_price, created_at) VALUES
('item_1001_1', 'ord_1001', 'prod_01', 'Sony WH-1000XM5 Noise Canceling Headphones', 'Sony', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80', 29990.00, 1, 29990.00, '2025-01-15 14:20:00'),
('item_1002_1', 'ord_1002', 'prod_09', 'Adidas Ultraboost Light Running Shoes', 'Adidas', 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&auto=format&fit=crop&q=80', 14999.00, 1, 14999.00, '2025-01-22 09:30:00'),
('item_1003_1', 'ord_1003', 'prod_08', 'Nike Air Force 1 \'07 Triple White', 'Nike', 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&auto=format&fit=crop&q=80', 7495.00, 1, 7495.00, '2025-01-25 17:45:00')
ON DUPLICATE KEY UPDATE product_name=VALUES(product_name);
