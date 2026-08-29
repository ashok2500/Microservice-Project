package com.shopvibe.userorder.controller;

import com.shopvibe.userorder.dto.ProfileUpdateRequest;
import com.shopvibe.userorder.service.UserService;
import com.shopvibe.userorder.util.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(Authentication authentication) {
        if (authentication == null || !(authentication.getPrincipal() instanceof Map<?, ?> principal)) {
            return ResponseEntity.status(401).body(ApiResponse.error("Unauthorized"));
        }
        String userId = (String) principal.get("id");
        return userService.getProfile(userId);
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(Authentication authentication, @RequestBody ProfileUpdateRequest request) {
        if (authentication == null || !(authentication.getPrincipal() instanceof Map<?, ?> principal)) {
            return ResponseEntity.status(401).body(ApiResponse.error("Unauthorized"));
        }
        String userId = (String) principal.get("id");
        return userService.updateProfile(userId, request);
    }
}
