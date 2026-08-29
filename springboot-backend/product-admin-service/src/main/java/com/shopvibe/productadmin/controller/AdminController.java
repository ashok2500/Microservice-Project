package com.shopvibe.productadmin.controller;

import com.shopvibe.productadmin.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboardSummary(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        return adminService.getDashboardSummary(authHeader);
    }

    @GetMapping("/products")
    public ResponseEntity<?> getAdminProducts(
            @RequestParam(value = "search", required = false) String search,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "stockStatus", required = false) String stockStatus
    ) {
        return adminService.getAdminProducts(search, category, stockStatus);
    }

    @GetMapping("/orders")
    public ResponseEntity<?> getAdminOrders(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam Map<String, String> queryParams
    ) {
        return adminService.getAdminOrders(authHeader, queryParams);
    }
}
