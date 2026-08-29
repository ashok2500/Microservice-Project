package com.shopvibe.productadmin.dto;

import com.shopvibe.productadmin.entity.Product;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class AdminDashboardResponse {
    private long totalProducts;
    private long totalCategories;
    private long lowStockCount;
    private List<Product> lowStockProducts;
    private List<CategoryDistDto> categoryDistribution;

    // Cross-service order stats
    private long totalOrders;
    private BigDecimal totalRevenue;
    private long customersCount;
    private List<?> recentOrders;
    private Map<String, ?> statusCounts;

    public AdminDashboardResponse() {}

    public long getTotalProducts() { return totalProducts; }
    public void setTotalProducts(long totalProducts) { this.totalProducts = totalProducts; }

    public long getTotalCategories() { return totalCategories; }
    public void setTotalCategories(long totalCategories) { this.totalCategories = totalCategories; }

    public long getLowStockCount() { return lowStockCount; }
    public void setLowStockCount(long lowStockCount) { this.lowStockCount = lowStockCount; }

    public List<Product> getLowStockProducts() { return lowStockProducts; }
    public void setLowStockProducts(List<Product> lowStockProducts) { this.lowStockProducts = lowStockProducts; }

    public List<CategoryDistDto> getCategoryDistribution() { return categoryDistribution; }
    public void setCategoryDistribution(List<CategoryDistDto> categoryDistribution) { this.categoryDistribution = categoryDistribution; }

    public long getTotalOrders() { return totalOrders; }
    public void setTotalOrders(long totalOrders) { this.totalOrders = totalOrders; }

    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }

    public long getCustomersCount() { return customersCount; }
    public void setCustomersCount(long customersCount) { this.customersCount = customersCount; }

    public List<?> getRecentOrders() { return recentOrders; }
    public void setRecentOrders(List<?> recentOrders) { this.recentOrders = recentOrders; }

    public Map<String, ?> getStatusCounts() { return statusCounts; }
    public void setStatusCounts(Map<String, ?> statusCounts) { this.statusCounts = statusCounts; }

    public static class CategoryDistDto {
        private String name;
        private long count;

        public CategoryDistDto() {}

        public CategoryDistDto(String name, long count) {
            this.name = name;
            this.count = count;
        }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public long getCount() { return count; }
        public void setCount(long count) { this.count = count; }
    }
}
