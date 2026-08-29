package com.shopvibe.userorder.controller;

import com.shopvibe.userorder.dto.AddToCartRequest;
import com.shopvibe.userorder.dto.UpdateCartItemRequest;
import com.shopvibe.userorder.service.CartService;
import com.shopvibe.userorder.util.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    private String getUserId(Authentication authentication) {
        if (authentication != null && authentication.getPrincipal() instanceof Map<?, ?> principal) {
            return (String) principal.get("id");
        }
        return null;
    }

    @GetMapping
    public ResponseEntity<?> getCart(Authentication authentication) {
        String userId = getUserId(authentication);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Unauthorized"));
        return cartService.getCart(userId);
    }

    @PostMapping
    public ResponseEntity<?> addToCart(Authentication authentication, @RequestBody AddToCartRequest request) {
        String userId = getUserId(authentication);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Unauthorized"));
        return cartService.addToCart(userId, request);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCartItem(Authentication authentication, @PathVariable("id") String itemId, @RequestBody UpdateCartItemRequest request) {
        String userId = getUserId(authentication);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Unauthorized"));
        return cartService.updateCartItem(userId, itemId, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> removeCartItem(Authentication authentication, @PathVariable("id") String itemId) {
        String userId = getUserId(authentication);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Unauthorized"));
        return cartService.removeCartItem(userId, itemId);
    }

    @DeleteMapping
    public ResponseEntity<?> clearCart(Authentication authentication) {
        String userId = getUserId(authentication);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Unauthorized"));
        return cartService.clearCart(userId);
    }
}
