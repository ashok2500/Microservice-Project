package com.shopvibe.userorder.controller;

import com.shopvibe.userorder.dto.CreateOrderRequest;
import com.shopvibe.userorder.dto.UpdateOrderStatusRequest;
import com.shopvibe.userorder.service.OrderService;
import com.shopvibe.userorder.util.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    private String getUserId(Authentication authentication) {
        if (authentication != null && authentication.getPrincipal() instanceof Map<?, ?> principal) {
            return (String) principal.get("id");
        }
        return null;
    }

    private String getRole(Authentication authentication) {
        if (authentication != null && authentication.getPrincipal() instanceof Map<?, ?> principal) {
            return (String) principal.get("role");
        }
        return "CUSTOMER";
    }

    @PostMapping
    public ResponseEntity<?> createOrder(Authentication authentication, @RequestBody CreateOrderRequest request) {
        String userId = getUserId(authentication);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Unauthorized"));
        return orderService.createOrder(userId, request);
    }

    @GetMapping
    public ResponseEntity<?> getMyOrders(Authentication authentication) {
        String userId = getUserId(authentication);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Unauthorized"));
        return orderService.getMyOrders(userId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getOrderById(Authentication authentication, @PathVariable("id") String orderId) {
        String userId = getUserId(authentication);
        String role = getRole(authentication);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Unauthorized"));
        return orderService.getOrderById(orderId, userId, role);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable("id") String orderId, @RequestBody UpdateOrderStatusRequest request) {
        return orderService.updateOrderStatus(orderId, request.getStatus());
    }

    @GetMapping("/admin/all")
    public ResponseEntity<?> getAllOrdersAdmin(@RequestParam(value = "status", required = false) String status,
                                              @RequestParam(value = "search", required = false) String search) {
        return orderService.getAllOrdersAdmin(status, search);
    }

    @GetMapping("/admin/stats")
    public ResponseEntity<?> getOrderStatsAdmin() {
        return orderService.getOrderStatsAdmin();
    }
}
