package com.shopvibe.productadmin.service;

import com.shopvibe.productadmin.dto.AdminDashboardResponse;
import com.shopvibe.productadmin.entity.Category;
import com.shopvibe.productadmin.entity.Product;
import com.shopvibe.productadmin.repository.CategoryRepository;
import com.shopvibe.productadmin.repository.ProductRepository;
import com.shopvibe.productadmin.util.ApiResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final RestTemplate restTemplate;

    @Value("${services.user-order-service.url:http://localhost:5001}")
    private String userOrderServiceUrl;

    public AdminService(ProductRepository productRepository, CategoryRepository categoryRepository, RestTemplate restTemplate) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.restTemplate = restTemplate;
    }

    public ResponseEntity<?> getDashboardSummary(String authHeader) {
        List<Product> products = productRepository.findAll();
        List<Category> categories = categoryRepository.findAll();

        List<Product> lowStockProducts = products.stream()
                .filter(p -> p.getStock() != null && p.getStock() <= 10)
                .collect(Collectors.toList());

        List<AdminDashboardResponse.CategoryDistDto> categoryDist = categories.stream().map(cat -> {
            long count = products.stream().filter(p -> cat.getId().equals(p.getCategoryId())).count();
            return new AdminDashboardResponse.CategoryDistDto(cat.getName(), count);
        }).collect(Collectors.toList());

        AdminDashboardResponse summary = new AdminDashboardResponse();
        summary.setTotalProducts(products.size());
        summary.setTotalCategories(categories.size());
        summary.setLowStockCount(lowStockProducts.size());
        summary.setLowStockProducts(lowStockProducts.stream().limit(8).collect(Collectors.toList()));
        summary.setCategoryDistribution(categoryDist);

        // Cross-service call to user-order-service
        try {
            String url = userOrderServiceUrl + "/api/orders/admin/stats";
            HttpHeaders headers = new HttpHeaders();
            if (authHeader != null) headers.set("Authorization", authHeader);

            HttpEntity<?> entity = new HttpEntity<>(headers);
            @SuppressWarnings("unchecked")
            ResponseEntity<Map> response = restTemplate.exchange(url, HttpMethod.GET, entity, Map.class);

            if (response.getBody() != null && response.getBody().get("data") instanceof Map<?, ?> orderData) {
                if (orderData.get("totalOrders") instanceof Number n) summary.setTotalOrders(n.longValue());
                if (orderData.get("totalRevenue") instanceof Number n) summary.setTotalRevenue(BigDecimal.valueOf(n.doubleValue()));
                if (orderData.get("customersCount") instanceof Number n) summary.setCustomersCount(n.longValue());
                if (orderData.get("recentOrders") instanceof List<?> list) summary.setRecentOrders(list);
                if (orderData.get("statusCounts") instanceof Map<?, ?> map) summary.setStatusCounts((Map<String, ?>) map);
            }
        } catch (Exception e) {
            System.err.println("[AdminService] Could not pull cross-service order stats: " + e.getMessage());
        }

        return ResponseEntity.ok(ApiResponse.success("Admin dashboard summary retrieved", summary));
    }

    public ResponseEntity<?> getAdminProducts(String search, String category, String stockStatus) {
        List<Product> products = productRepository.findAll();

        List<Product> filtered = new ArrayList<>(products);

        if (search != null && !search.trim().isEmpty()) {
            String q = search.toLowerCase().trim();
            filtered = filtered.stream().filter(p ->
                    (p.getName() != null && p.getName().toLowerCase().contains(q)) ||
                    (p.getBrand() != null && p.getBrand().toLowerCase().contains(q)) ||
                    (p.getCategoryName() != null && p.getCategoryName().toLowerCase().contains(q))
            ).collect(Collectors.toList());
        }

        if (category != null && !category.trim().isEmpty() && !"all".equalsIgnoreCase(category)) {
            filtered = filtered.stream().filter(p -> p.getCategoryId() != null && p.getCategoryId().equalsIgnoreCase(category.trim()))
                    .collect(Collectors.toList());
        }

        if ("low".equalsIgnoreCase(stockStatus)) {
            filtered = filtered.stream().filter(p -> p.getStock() != null && p.getStock() > 0 && p.getStock() <= 10).collect(Collectors.toList());
        } else if ("out".equalsIgnoreCase(stockStatus)) {
            filtered = filtered.stream().filter(p -> p.getStock() == null || p.getStock() == 0).collect(Collectors.toList());
        } else if ("in".equalsIgnoreCase(stockStatus)) {
            filtered = filtered.stream().filter(p -> p.getStock() != null && p.getStock() > 10).collect(Collectors.toList());
        }

        filtered.sort((a, b) -> {
            if (a.getCreatedAt() == null || b.getCreatedAt() == null) return 0;
            return b.getCreatedAt().compareTo(a.getCreatedAt());
        });

        return ResponseEntity.ok(ApiResponse.success("Admin products retrieved", filtered));
    }

    public ResponseEntity<?> getAdminOrders(String authHeader, Map<String, String> queryParams) {
        try {
            StringBuilder urlBuilder = new StringBuilder(userOrderServiceUrl + "/api/orders/admin/all?");
            if (queryParams != null) {
                queryParams.forEach((k, v) -> urlBuilder.append(k).append("=").append(v).append("&"));
            }
            HttpHeaders headers = new HttpHeaders();
            if (authHeader != null) headers.set("Authorization", authHeader);

            HttpEntity<?> entity = new HttpEntity<>(headers);
            return restTemplate.exchange(urlBuilder.toString(), HttpMethod.GET, entity, Object.class);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(ApiResponse.error("Failed to proxy admin orders: " + e.getMessage()));
        }
    }
}
