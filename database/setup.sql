-- ==============================================================================
-- ShopVibe E-Commerce Database Setup Script
-- MySQL 8.0+
-- ==============================================================================

-- Create unified database for ShopVibe
CREATE DATABASE IF NOT EXISTS shopvibe_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE shopvibe_db;

-- Display confirmation
SELECT 'ShopVibe database created and selected successfully.' AS status;
