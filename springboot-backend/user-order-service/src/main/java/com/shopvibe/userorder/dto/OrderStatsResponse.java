package com.shopvibe.userorder.dto;

import com.shopvibe.userorder.entity.Order;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class OrderStatsResponse {
    private long totalOrders;
    private BigDecimal totalRevenue;
    private long customersCount;
    private List<Order> recentOrders;
    private Map<String, Long> statusCounts;

    public OrderStatsResponse() {}

    public OrderStatsResponse(long totalOrders, BigDecimal totalRevenue, long customersCount, List<Order> recentOrders, Map<String, Long> statusCounts) {
        this.totalOrders = totalOrders;
        this.totalRevenue = totalRevenue;
        this.customersCount = customersCount;
        this.recentOrders = recentOrders;
        this.statusCounts = statusCounts;
    }

    public long getTotalOrders() { return totalOrders; }
    public void setTotalOrders(long totalOrders) { this.totalOrders = totalOrders; }

    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }

    public long getCustomersCount() { return customersCount; }
    public void setCustomersCount(long customersCount) { this.customersCount = customersCount; }

    public List<Order> getRecentOrders() { return recentOrders; }
    public void setRecentOrders(List<Order> recentOrders) { this.recentOrders = recentOrders; }

    public Map<String, Long> getStatusCounts() { return statusCounts; }
    public void setStatusCounts(Map<String, Long> statusCounts) { this.statusCounts = statusCounts; }
}
