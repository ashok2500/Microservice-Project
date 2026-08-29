package com.shopvibe.productadmin.init;

import com.shopvibe.productadmin.entity.Category;
import com.shopvibe.productadmin.entity.Product;
import com.shopvibe.productadmin.repository.CategoryRepository;
import com.shopvibe.productadmin.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

@Component
public class ProductDataInitializer implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public ProductDataInitializer(CategoryRepository categoryRepository, ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    @Override
    public void run(String... args) {
        if (categoryRepository.count() == 0) {
            System.out.println("[ProductDataInitializer] Seeding categories and catalog products...");

            List<Category> categories = Arrays.asList(
                    new Category("cat_electronics", "Electronics & Gadgets", "electronics", "High performance laptops, smartphones, noise-cancelling audio & smart tech.", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80"),
                    new Category("cat_fashion", "Fashion & Apparel", "fashion", "Premium everyday streetwear, denim jackets, tees & modern minimalist apparel.", "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=800&auto=format&fit=crop&q=80"),
                    new Category("cat_footwear", "Footwear & Sneakers", "footwear", "Performance running shoes, lifestyle sneakers and outdoor footwear.", "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80"),
                    new Category("cat_home", "Home & Kitchen", "home-kitchen", "Aesthetic home decor, smart kitchen appliances, barista-grade coffee makers.", "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&auto=format&fit=crop&q=80"),
                    new Category("cat_beauty", "Beauty & Skincare", "beauty-skincare", "Dermatologist-formulated serums, organic skincare, grooming & luxury fragrances.", "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80"),
                    new Category("cat_sports", "Sports & Outdoors", "sports-outdoors", "Pro workout gear, ergonomic yoga accessories, smart fitness trackers & hydration.", "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80"),
                    new Category("cat_accessories", "Watches & Accessories", "watches-accessories", "Precision luxury watches, polarized sunglasses, leather wallets & bags.", "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80")
            );
            categoryRepository.saveAll(categories);

            List<Product> products = Arrays.asList(
                    new Product("prod_01", "Sony WH-1000XM5 Noise Canceling Headphones", "Industry-leading noise cancellation with two processors and 8 microphones. Ultra-comfortable lightweight design with 30-hour battery life.", BigDecimal.valueOf(34990), BigDecimal.valueOf(29990), "cat_electronics", "Electronics & Gadgets", "Sony", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80", 24, BigDecimal.valueOf(4.8), 412),
                    new Product("prod_02", "Apple MacBook Pro 14\" M3 Pro", "Supercharged by M3 Pro with 12-core CPU and 18-core GPU. Stunning Liquid Retina XDR display and up to 18 hours of battery life.", BigDecimal.valueOf(199900), BigDecimal.valueOf(184900), "cat_electronics", "Electronics & Gadgets", "Apple", "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80", 12, BigDecimal.valueOf(4.9), 238),
                    new Product("prod_03", "Logitech MX Master 3S Wireless Mouse", "Quiet clicks and 8K DPI track-on-glass sensor. Ergonomic hand-sculpted design with ultra-fast MagSpeed electromagnetic scrolling.", BigDecimal.valueOf(9995), BigDecimal.valueOf(7995), "cat_electronics", "Electronics & Gadgets", "Logitech", "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=80", 45, BigDecimal.valueOf(4.7), 890),
                    new Product("prod_04", "Apple iPad Air 11-inch M2", "Incredible performance with M2 chip, Liquid Retina display, landscape front camera, and ultra-fast Wi-Fi 6E connectivity.", BigDecimal.valueOf(59900), BigDecimal.valueOf(54900), "cat_electronics", "Electronics & Gadgets", "Apple", "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&auto=format&fit=crop&q=80", 18, BigDecimal.valueOf(4.8), 310),
                    new Product("prod_05", "Bose QuietComfort Ultra Earbuds", "World-class noise cancellation, breakthrough spatialized audio, and CustomTune technology for sound shaped to you.", BigDecimal.valueOf(25900), BigDecimal.valueOf(21900), "cat_electronics", "Electronics & Gadgets", "Bose", "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80", 30, BigDecimal.valueOf(4.6), 175),
                    new Product("prod_06", "Levi's Vintage Fit Trucker Denim Jacket", "Iconic authentic silhouette crafted from 100% heavyweight cotton denim. Classic button flap chest pockets with timeless copper hardware.", BigDecimal.valueOf(6999), BigDecimal.valueOf(4899), "cat_fashion", "Fashion & Apparel", "Levi's", "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&auto=format&fit=crop&q=80", 35, BigDecimal.valueOf(4.7), 520),
                    new Product("prod_07", "Ralph Lauren Slim-Fit Oxford Shirt", "Pure yarn-dyed cotton weave featuring signature embroidered pony on the left chest with tailored button-down collar.", BigDecimal.valueOf(8500), BigDecimal.valueOf(6800), "cat_fashion", "Fashion & Apparel", "Ralph Lauren", "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80", 28, BigDecimal.valueOf(4.6), 310),
                    new Product("prod_08", "Nike Air Force 1 '07 Triple White", "The radiance lives on in the Nike Air Force 1 '07, the b-ball icon that puts a fresh spin on what you know best: crisp leather and clean lines.", BigDecimal.valueOf(8195), BigDecimal.valueOf(7495), "cat_footwear", "Footwear & Sneakers", "Nike", "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&auto=format&fit=crop&q=80", 50, BigDecimal.valueOf(4.9), 1420),
                    new Product("prod_09", "Adidas Ultraboost Light Running Shoes", "Experience epic energy return with the lightest Ultraboost ever made. BOOST midsole and Continental rubber outsole.", BigDecimal.valueOf(18999), BigDecimal.valueOf(14999), "cat_footwear", "Footwear & Sneakers", "Adidas", "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&auto=format&fit=crop&q=80", 22, BigDecimal.valueOf(4.8), 680),
                    new Product("prod_10", "De'Longhi Dedica Deluxe Espresso Machine", "Compact 15-bar pump espresso and cappuccino maker. Brew rich espresso drinks with adjustable milk frother steam wand.", BigDecimal.valueOf(24999), BigDecimal.valueOf(19999), "cat_home", "Home & Kitchen", "De'Longhi", "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80", 14, BigDecimal.valueOf(4.7), 290),
                    new Product("prod_11", "Dyson V12 Detect Slim Cordless Vacuum", "Laser reveals microscopic dust. Intelligently optimizes suction and run time with piezo sensor and LCD screen.", BigDecimal.valueOf(55900), BigDecimal.valueOf(47900), "cat_home", "Home & Kitchen", "Dyson", "https://images.unsplash.com/photo-1558317374-067fb5f30001?w=800&auto=format&fit=crop&q=80", 8, BigDecimal.valueOf(4.9), 185),
                    new Product("prod_12", "Estee Lauder Advanced Night Repair Serum", "Deep-penetrating face serum that significantly reduces the look of multiple signs of aging caused by modern life.", BigDecimal.valueOf(10500), BigDecimal.valueOf(8900), "cat_beauty", "Beauty & Skincare", "Estee Lauder", "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&auto=format&fit=crop&q=80", 40, BigDecimal.valueOf(4.8), 740),
                    new Product("prod_13", "Garmin Forerunner 965 GPS Smartwatch", "Bright AMOLED touchscreen display with lightweight titanium bezel and advanced training metrics for marathon runners.", BigDecimal.valueOf(67490), BigDecimal.valueOf(59990), "cat_sports", "Sports & Outdoors", "Garmin", "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=800&auto=format&fit=crop&q=80", 15, BigDecimal.valueOf(4.9), 210),
                    new Product("prod_14", "Seiko Presage Cocktail Time Automatic Watch", "Elegant textured sunburst dial with box-shaped Hardlex crystal, exhibition case back, and 41-hour power reserve movement.", BigDecimal.valueOf(38500), BigDecimal.valueOf(32900), "cat_accessories", "Watches & Accessories", "Seiko", "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80", 16, BigDecimal.valueOf(4.8), 340),
                    new Product("prod_15", "Ray-Ban Classic Polarized Aviator Sunglasses", "Timeless teardrop shape crafted with gold metal frames and crystal polarized green classic G-15 high clarity lenses.", BigDecimal.valueOf(11990), BigDecimal.valueOf(9590), "cat_accessories", "Watches & Accessories", "Ray-Ban", "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80", 38, BigDecimal.valueOf(4.7), 960)
            );
            productRepository.saveAll(products);

            System.out.println("[ProductDataInitializer] Categories and products seeded successfully.");
        }
    }
}
