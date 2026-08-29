package com.shopvibe.userorder.service;

import com.shopvibe.userorder.dto.AddToCartRequest;
import com.shopvibe.userorder.dto.CartSummaryResponse;
import com.shopvibe.userorder.dto.UpdateCartItemRequest;
import com.shopvibe.userorder.entity.Cart;
import com.shopvibe.userorder.entity.CartItem;
import com.shopvibe.userorder.repository.CartItemRepository;
import com.shopvibe.userorder.repository.CartRepository;
import com.shopvibe.userorder.util.ApiResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final RestTemplate restTemplate;

    @Value("${services.product-service.url:http://localhost:5002}")
    private String productServiceUrl;

    public CartService(CartRepository cartRepository, CartItemRepository cartItemRepository, RestTemplate restTemplate) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.restTemplate = restTemplate;
    }

    private Cart getOrCreateCart(String userId) {
        return cartRepository.findByUserId(userId).orElseGet(() -> {
            Cart newCart = new Cart("cart_" + UUID.randomUUID().toString().replace("-", "").substring(0, 10), userId);
            return cartRepository.save(newCart);
        });
    }

    private int fetchLiveProductStock(String productId, int fallbackStock) {
        try {
            String url = productServiceUrl + "/api/products/" + productId;
            @SuppressWarnings("unchecked")
            Map<String, Object> resp = restTemplate.getForObject(url, Map.class);
            if (resp != null && resp.get("data") instanceof Map<?, ?> data) {
                Object stockObj = data.get("stock");
                if (stockObj instanceof Number num) {
                    return num.intValue();
                }
            }
        } catch (Exception ignored) {
        }
        return fallbackStock;
    }

    public ResponseEntity<?> getCart(String userId) {
        Cart cart = getOrCreateCart(userId);
        CartSummaryResponse summary = CartSummaryResponse.calculate(cart.getId(), cart.getItems());
        return ResponseEntity.ok(ApiResponse.success("Cart retrieved successfully", summary));
    }

    @Transactional
    public ResponseEntity<?> addToCart(String userId, AddToCartRequest request) {
        if (request.getProductId() == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Product ID is required"));
        }

        int requestedQty = (request.getQuantity() != null && request.getQuantity() > 0) ? request.getQuantity() : 1;
        int availableStock = fetchLiveProductStock(request.getProductId(), request.getStock() != null ? request.getStock() : 99);

        Cart cart = getOrCreateCart(userId);

        Optional<CartItem> existingItemOpt = cart.getItems().stream()
                .filter(item -> item.getProductId().equals(request.getProductId()))
                .findFirst();

        BigDecimal effectivePrice = request.getDiscountPrice() != null ? request.getDiscountPrice() : request.getPrice();

        if (existingItemOpt.isPresent()) {
            CartItem existing = existingItemOpt.get();
            int newQuantity = existing.getQuantity() + requestedQty;
            if (newQuantity > availableStock) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Cannot add more. Only " + availableStock + " items in stock."));
            }
            existing.setQuantity(newQuantity);
            existing.setStock(availableStock);
            if (effectivePrice != null) existing.setPrice(effectivePrice);
            if (request.getPrice() != null) existing.setOriginalPrice(request.getPrice());
            if (request.getImage() != null) existing.setImage(request.getImage());
            if (request.getName() != null) existing.setName(request.getName());
            if (request.getBrand() != null) existing.setBrand(request.getBrand());
            cartItemRepository.save(existing);
        } else {
            if (requestedQty > availableStock) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Cannot add " + requestedQty + ". Only " + availableStock + " items in stock."));
            }
            CartItem newItem = new CartItem();
            newItem.setId("cart_item_" + System.currentTimeMillis() + "_" + UUID.randomUUID().toString().substring(0, 5));
            newItem.setCart(cart);
            newItem.setProductId(request.getProductId());
            newItem.setName(request.getName() != null ? request.getName() : "Product");
            newItem.setPrice(effectivePrice != null ? effectivePrice : BigDecimal.ZERO);
            newItem.setOriginalPrice(request.getPrice());
            newItem.setImage(request.getImage());
            newItem.setBrand(request.getBrand() != null ? request.getBrand() : "");
            newItem.setQuantity(requestedQty);
            newItem.setStock(availableStock);

            cart.getItems().add(newItem);
            cartItemRepository.save(newItem);
        }

        Cart updatedCart = cartRepository.save(cart);
        CartSummaryResponse summary = CartSummaryResponse.calculate(updatedCart.getId(), updatedCart.getItems());

        return ResponseEntity.ok(ApiResponse.success("Item added to cart", summary));
    }

    @Transactional
    public ResponseEntity<?> updateCartItem(String userId, String itemId, UpdateCartItemRequest request) {
        if (request.getQuantity() == null || request.getQuantity() < 1) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Quantity must be at least 1"));
        }

        Cart cart = getOrCreateCart(userId);

        Optional<CartItem> itemOpt = cart.getItems().stream()
                .filter(item -> item.getId().equals(itemId) || item.getProductId().equals(itemId))
                .findFirst();

        if (itemOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Item not found in cart"));
        }

        CartItem item = itemOpt.get();
        int availableStock = fetchLiveProductStock(item.getProductId(), item.getStock());

        if (request.getQuantity() > availableStock) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Requested quantity exceeds available stock of " + availableStock + "."));
        }

        item.setQuantity(request.getQuantity());
        item.setStock(availableStock);
        cartItemRepository.save(item);

        Cart updatedCart = cartRepository.save(cart);
        CartSummaryResponse summary = CartSummaryResponse.calculate(updatedCart.getId(), updatedCart.getItems());

        return ResponseEntity.ok(ApiResponse.success("Cart updated successfully", summary));
    }

    @Transactional
    public ResponseEntity<?> removeCartItem(String userId, String itemId) {
        Cart cart = getOrCreateCart(userId);

        boolean removed = cart.getItems().removeIf(item -> item.getId().equals(itemId) || item.getProductId().equals(itemId));
        if (!removed) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Item not found in cart"));
        }

        Cart updatedCart = cartRepository.save(cart);
        CartSummaryResponse summary = CartSummaryResponse.calculate(updatedCart.getId(), updatedCart.getItems());

        return ResponseEntity.ok(ApiResponse.success("Item removed from cart", summary));
    }

    @Transactional
    public ResponseEntity<?> clearCart(String userId) {
        Cart cart = getOrCreateCart(userId);
        cart.getItems().clear();
        Cart updatedCart = cartRepository.save(cart);
        CartSummaryResponse summary = CartSummaryResponse.calculate(updatedCart.getId(), updatedCart.getItems());

        return ResponseEntity.ok(ApiResponse.success("Cart cleared successfully", summary));
    }
}
