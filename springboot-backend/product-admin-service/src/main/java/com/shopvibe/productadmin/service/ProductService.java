package com.shopvibe.productadmin.service;

import com.shopvibe.productadmin.dto.ProductListResponse;
import com.shopvibe.productadmin.dto.ProductRequest;
import com.shopvibe.productadmin.dto.StockUpdateRequest;
import com.shopvibe.productadmin.entity.Category;
import com.shopvibe.productadmin.entity.Product;
import com.shopvibe.productadmin.repository.CategoryRepository;
import com.shopvibe.productadmin.repository.ProductRepository;
import com.shopvibe.productadmin.util.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    public ResponseEntity<?> getProducts(String search, String category, String brand,
                                         BigDecimal minPrice, BigDecimal maxPrice,
                                         BigDecimal minRating, Boolean inStock, Boolean featured,
                                         String sort, Integer page, Integer limit) {
        List<Product> allProducts = productRepository.findAll();

        List<Product> filtered = new ArrayList<>(allProducts);

        // 1. Search Filter
        if (search != null && !search.trim().isEmpty()) {
            String q = search.toLowerCase().trim();
            filtered = filtered.stream().filter(p ->
                    (p.getName() != null && p.getName().toLowerCase().contains(q)) ||
                    (p.getDescription() != null && p.getDescription().toLowerCase().contains(q)) ||
                    (p.getBrand() != null && p.getBrand().toLowerCase().contains(q)) ||
                    (p.getCategoryName() != null && p.getCategoryName().toLowerCase().contains(q))
            ).collect(Collectors.toList());
        }

        // 2. Category Filter
        if (category != null && !category.trim().isEmpty() && !"all".equalsIgnoreCase(category)) {
            String cat = category.toLowerCase().trim();
            filtered = filtered.stream().filter(p ->
                    (p.getCategoryId() != null && p.getCategoryId().equalsIgnoreCase(cat)) ||
                    (p.getCategoryName() != null && p.getCategoryName().toLowerCase().contains(cat))
            ).collect(Collectors.toList());
        }

        // 3. Brand Filter
        if (brand != null && !brand.trim().isEmpty() && !"all".equalsIgnoreCase(brand)) {
            List<String> brandList = Arrays.stream(brand.split(","))
                    .map(b -> b.trim().toLowerCase())
                    .collect(Collectors.toList());
            filtered = filtered.stream().filter(p ->
                    p.getBrand() != null && brandList.contains(p.getBrand().toLowerCase())
            ).collect(Collectors.toList());
        }

        // 4. Price range filter
        if (minPrice != null) {
            filtered = filtered.stream().filter(p -> {
                BigDecimal effectivePrice = p.getDiscountPrice() != null ? p.getDiscountPrice() : p.getPrice();
                return effectivePrice != null && effectivePrice.compareTo(minPrice) >= 0;
            }).collect(Collectors.toList());
        }
        if (maxPrice != null) {
            filtered = filtered.stream().filter(p -> {
                BigDecimal effectivePrice = p.getDiscountPrice() != null ? p.getDiscountPrice() : p.getPrice();
                return effectivePrice != null && effectivePrice.compareTo(maxPrice) <= 0;
            }).collect(Collectors.toList());
        }

        // 5. Min Rating
        if (minRating != null) {
            filtered = filtered.stream().filter(p ->
                    p.getRating() != null && p.getRating().compareTo(minRating) >= 0
            ).collect(Collectors.toList());
        }

        // 6. In Stock
        if (Boolean.TRUE.equals(inStock)) {
            filtered = filtered.stream().filter(p -> p.getStock() != null && p.getStock() > 0).collect(Collectors.toList());
        }

        // 7. Featured
        if (Boolean.TRUE.equals(featured)) {
            filtered = filtered.stream().filter(p -> {
                boolean highRating = p.getRating() != null && p.getRating().compareTo(BigDecimal.valueOf(4.7)) >= 0;
                boolean bigDiscount = p.getPrice() != null && p.getDiscountPrice() != null &&
                        p.getPrice().subtract(p.getDiscountPrice()).compareTo(BigDecimal.valueOf(30)) > 0;
                return highRating || bigDiscount;
            }).collect(Collectors.toList());
        }

        // Sort
        String sortOption = sort != null ? sort : "newest";
        switch (sortOption) {
            case "price_asc":
            case "price-low-high":
                filtered.sort(Comparator.comparing(p -> p.getDiscountPrice() != null ? p.getDiscountPrice() : p.getPrice()));
                break;
            case "price_desc":
            case "price-high-low":
                filtered.sort((a, b) -> {
                    BigDecimal priceA = a.getDiscountPrice() != null ? a.getDiscountPrice() : a.getPrice();
                    BigDecimal priceB = b.getDiscountPrice() != null ? b.getDiscountPrice() : b.getPrice();
                    return priceB.compareTo(priceA);
                });
                break;
            case "rating":
                filtered.sort((a, b) -> {
                    BigDecimal ratA = a.getRating() != null ? a.getRating() : BigDecimal.ZERO;
                    BigDecimal ratB = b.getRating() != null ? b.getRating() : BigDecimal.ZERO;
                    return ratB.compareTo(ratA);
                });
                break;
            case "popularity":
                filtered.sort((a, b) -> {
                    int revA = a.getReviewCount() != null ? a.getReviewCount() : 0;
                    int revB = b.getReviewCount() != null ? b.getReviewCount() : 0;
                    return Integer.compare(revB, revA);
                });
                break;
            case "newest":
            default:
                filtered.sort((a, b) -> {
                    if (a.getCreatedAt() == null || b.getCreatedAt() == null) return 0;
                    return b.getCreatedAt().compareTo(a.getCreatedAt());
                });
                break;
        }

        // Available metadata
        List<String> availableBrands = allProducts.stream()
                .map(Product::getBrand)
                .filter(Objects::nonNull)
                .filter(b -> !b.isBlank())
                .distinct()
                .sorted()
                .collect(Collectors.toList());

        BigDecimal minCatalogPrice = allProducts.stream()
                .map(p -> p.getDiscountPrice() != null ? p.getDiscountPrice() : p.getPrice())
                .filter(Objects::nonNull)
                .min(BigDecimal::compareTo)
                .orElse(BigDecimal.ZERO);

        BigDecimal maxCatalogPrice = allProducts.stream()
                .map(p -> p.getDiscountPrice() != null ? p.getDiscountPrice() : p.getPrice())
                .filter(Objects::nonNull)
                .max(BigDecimal::compareTo)
                .orElse(BigDecimal.valueOf(100000));

        // Pagination
        int pageNum = (page != null && page > 0) ? page : 1;
        int limitNum = (limit != null && limit > 0) ? limit : 12;
        int total = filtered.size();
        int totalPages = (int) Math.ceil((double) total / limitNum);
        if (totalPages == 0) totalPages = 1;

        int startIndex = (pageNum - 1) * limitNum;
        List<Product> paginated = (startIndex >= total)
                ? Collections.emptyList()
                : filtered.subList(startIndex, Math.min(startIndex + limitNum, total));

        ProductListResponse.PaginationDto paginationDto = new ProductListResponse.PaginationDto(
                total, pageNum, limitNum, totalPages, pageNum < totalPages, pageNum > 1
        );

        ProductListResponse.MetaDto metaDto = new ProductListResponse.MetaDto(availableBrands, minCatalogPrice, maxCatalogPrice);

        ProductListResponse response = new ProductListResponse(paginated, paginationDto, metaDto);

        return ResponseEntity.ok(ApiResponse.success("Products retrieved successfully", response));
    }

    public ResponseEntity<?> getProductById(String id) {
        Optional<Product> prodOpt = productRepository.findById(id);
        if (prodOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Product not found"));
        }

        Product product = prodOpt.get();
        List<Product> related = productRepository.findByCategoryIdAndIdNot(product.getCategoryId(), product.getId())
                .stream().limit(4).collect(Collectors.toList());

        Map<String, Object> data = new HashMap<>();
        data.put("id", product.getId());
        data.put("name", product.getName());
        data.put("description", product.getDescription());
        data.put("price", product.getPrice());
        data.put("discountPrice", product.getDiscountPrice());
        data.put("categoryId", product.getCategoryId());
        data.put("categoryName", product.getCategoryName());
        data.put("brand", product.getBrand());
        data.put("image", product.getImage());
        data.put("stock", product.getStock());
        data.put("rating", product.getRating());
        data.put("reviewCount", product.getReviewCount());
        data.put("createdAt", product.getCreatedAt());
        data.put("updatedAt", product.getUpdatedAt());
        data.put("relatedProducts", related);

        return ResponseEntity.ok(ApiResponse.success("Product details retrieved", data));
    }

    @Transactional
    public ResponseEntity<?> createProduct(ProductRequest request) {
        if (request.getName() == null || request.getPrice() == null || request.getCategoryId() == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Product name, price, and category are required"));
        }

        String categoryName = "General";
        Optional<Category> catOpt = categoryRepository.findById(request.getCategoryId());
        if (catOpt.isPresent()) {
            categoryName = catOpt.get().getName();
        }

        String id = "prod_" + UUID.randomUUID().toString().replace("-", "").substring(0, 10);

        Product product = new Product(
                id,
                request.getName().trim(),
                request.getDescription() != null ? request.getDescription().trim() : "",
                request.getPrice(),
                request.getDiscountPrice(),
                request.getCategoryId(),
                categoryName,
                request.getBrand() != null ? request.getBrand().trim() : "Generic",
                request.getImage() != null ? request.getImage() : "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80",
                request.getStock() != null ? request.getStock() : 0,
                request.getRating() != null ? request.getRating() : BigDecimal.valueOf(4.5),
                request.getReviewCount() != null ? request.getReviewCount() : 0
        );

        Product saved = productRepository.save(product);

        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Product created successfully", saved));
    }

    @Transactional
    public ResponseEntity<?> updateProduct(String id, ProductRequest request) {
        Optional<Product> prodOpt = productRepository.findById(id);
        if (prodOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Product not found"));
        }

        Product product = prodOpt.get();

        if (request.getName() != null) product.setName(request.getName().trim());
        if (request.getDescription() != null) product.setDescription(request.getDescription().trim());
        if (request.getPrice() != null) product.setPrice(request.getPrice());
        if (request.getDiscountPrice() != null) product.setDiscountPrice(request.getDiscountPrice());
        if (request.getCategoryId() != null) {
            product.setCategoryId(request.getCategoryId());
            Optional<Category> cat = categoryRepository.findById(request.getCategoryId());
            cat.ifPresent(category -> product.setCategoryName(category.getName()));
        }
        if (request.getBrand() != null) product.setBrand(request.getBrand().trim());
        if (request.getImage() != null) product.setImage(request.getImage());
        if (request.getStock() != null) product.setStock(request.getStock());
        if (request.getRating() != null) product.setRating(request.getRating());
        if (request.getReviewCount() != null) product.setReviewCount(request.getReviewCount());

        Product updated = productRepository.save(product);

        return ResponseEntity.ok(ApiResponse.success("Product updated successfully", updated));
    }

    @Transactional
    public ResponseEntity<?> deleteProduct(String id) {
        Optional<Product> prodOpt = productRepository.findById(id);
        if (prodOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Product not found"));
        }

        productRepository.deleteById(id);

        return ResponseEntity.ok(ApiResponse.success("Product deleted successfully", null));
    }

    @Transactional
    public ResponseEntity<?> updateStock(String id, StockUpdateRequest request) {
        Optional<Product> prodOpt = productRepository.findById(id);
        if (prodOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Product not found"));
        }

        Product product = prodOpt.get();
        int currentStock = product.getStock() != null ? product.getStock() : 0;
        int newStock = currentStock;

        if (request.getStock() != null) {
            newStock = Math.max(0, request.getStock());
        } else if (request.getDecrement() != null) {
            newStock = Math.max(0, currentStock - request.getDecrement());
        } else if (request.getIncrement() != null) {
            newStock = currentStock + request.getIncrement();
        }

        product.setStock(newStock);
        Product updated = productRepository.save(product);

        return ResponseEntity.ok(ApiResponse.success("Stock updated successfully", updated));
    }
}
