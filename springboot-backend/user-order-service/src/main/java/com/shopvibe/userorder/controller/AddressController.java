package com.shopvibe.userorder.controller;

import com.shopvibe.userorder.dto.AddressRequest;
import com.shopvibe.userorder.service.AddressService;
import com.shopvibe.userorder.util.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/addresses")
public class AddressController {

    private final AddressService addressService;

    public AddressController(AddressService addressService) {
        this.addressService = addressService;
    }

    private String getUserId(Authentication authentication) {
        if (authentication != null && authentication.getPrincipal() instanceof Map<?, ?> principal) {
            return (String) principal.get("id");
        }
        return null;
    }

    @GetMapping
    public ResponseEntity<?> getAddresses(Authentication authentication) {
        String userId = getUserId(authentication);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Unauthorized"));
        return addressService.getAddresses(userId);
    }

    @PostMapping
    public ResponseEntity<?> createAddress(Authentication authentication, @RequestBody AddressRequest request) {
        String userId = getUserId(authentication);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Unauthorized"));
        return addressService.createAddress(userId, request);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateAddress(Authentication authentication, @PathVariable("id") String addressId, @RequestBody AddressRequest request) {
        String userId = getUserId(authentication);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Unauthorized"));
        return addressService.updateAddress(userId, addressId, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAddress(Authentication authentication, @PathVariable("id") String addressId) {
        String userId = getUserId(authentication);
        if (userId == null) return ResponseEntity.status(401).body(ApiResponse.error("Unauthorized"));
        return addressService.deleteAddress(userId, addressId);
    }
}
