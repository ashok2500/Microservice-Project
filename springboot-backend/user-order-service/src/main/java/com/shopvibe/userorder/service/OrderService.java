package com.shopvibe.userorder.service;

import com.shopvibe.userorder.dto.CreateOrderRequest;
import com.shopvibe.userorder.dto.OrderStatsResponse;
import com.shopvibe.userorder.entity.*;
import com.shopvibe.userorder.repository.*;
import com.shopvibe.userorder.util.ApiResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final RestTemplate restTemplate;

    @Value("${services.product-service.url:http://localhost:5002}")
    private String productServiceUrl;

    public OrderService(OrderRepository orderRepository,
                        OrderItemRepository orderItemRepository,
                        CartRepository cartRepository,
                        UserRepository userRepository,
                        RestTemplate restTemplate) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.restTemplate = restTemplate;
    }

    private void decrementProductStock(String productId, int quantity) {
        try {
            String url = productServiceUrl + "/api/products/" + productId + "/stock";
            Map<String, Object> body = Collections.singletonMap("decrement", quantity);
            restTemplate.exchange(url, HttpMethod.PUT, new HttpEntity<>(body), Map.class);
        } catch (Exception e) {
            System.err.println("[Warning] Could not decrement stock for product " + productId + ": " + e.getMessage());
        }
    }

    @Transactional
    public ResponseEntity<?> createOrder(String userId, CreateOrderRequest request) {
        CreateOrderRequest.ShippingAddressDto addressDto = request.getShippingAddress();
        if (addressDto == null || addressDto.getStreet() == null || addressDto.getCity() == null || addressDto.getPincode() == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Complete shipping address is required"));
        }

        List<CreateOrderRequest.OrderItemDto> orderItemsData = request.getItems();
        Optional<Cart> userCartOpt = cartRepository.findByUserId(userId);

        if (orderItemsData == null || orderItemsData.isEmpty()) {
            if (userCartOpt.isEmpty() || userCartOpt.get().getItems().isEmpty()) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Cannot place order with an empty cart"));
            }
            orderItemsData = userCartOpt.get().getItems().stream().map(ci -> {
                CreateOrderRequest.OrderItemDto dto = new CreateOrderRequest.OrderItemDto();
                dto.setProductId(ci.getProductId());
                dto.setName(ci.getName());
                dto.setProductName(ci.getName());
                dto.setBrand(ci.getBrand());
                dto.setImage(ci.getImage());
                dto.setPrice(ci.getPrice());
                dto.setQuantity(ci.getQuantity());
                return dto;
            }).collect(Collectors.toList());
        }

        Optional<User> userOpt = userRepository.findById(userId);
        String customerName = addressDto.getFullName() != null && !addressDto.getFullName().isBlank()
                ? addressDto.getFullName()
                : (userOpt.isPresent() ? userOpt.get().getName() : "Valued Customer");
        String customerEmail = userOpt.isPresent() ? userOpt.get().getEmail() : "customer@shopvibe.com";
        String customerPhone = addressDto.getPhone() != null && !addressDto.getPhone().isBlank()
                ? addressDto.getPhone()
                : (userOpt.isPresent() ? userOpt.get().getPhone() : "");

        BigDecimal subtotal = BigDecimal.ZERO;
        for (CreateOrderRequest.OrderItemDto item : orderItemsData) {
            BigDecimal price = item.getPrice() != null ? item.getPrice() : BigDecimal.ZERO;
            int qty = item.getQuantity() != null ? item.getQuantity() : 1;
            subtotal = subtotal.add(price.multiply(BigDecimal.valueOf(qty)));
        }

        BigDecimal discount = request.getDiscount();
        if (discount == null) {
            discount = subtotal.compareTo(BigDecimal.valueOf(5000)) > 0
                    ? subtotal.multiply(BigDecimal.valueOf(0.10)).setScale(0, java.math.RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;
        }

        BigDecimal deliveryCharge = request.getDeliveryCharge();
        if (deliveryCharge == null) {
            deliveryCharge = (subtotal.compareTo(BigDecimal.valueOf(999)) > 0 || subtotal.compareTo(BigDecimal.ZERO) == 0)
                    ? BigDecimal.ZERO
                    : BigDecimal.valueOf(99);
        }

        BigDecimal totalAmount = subtotal.subtract(discount).add(deliveryCharge);
        if (totalAmount.compareTo(BigDecimal.ZERO) < 0) totalAmount = BigDecimal.ZERO;

        String orderId = "ORD-IN-" + (System.currentTimeMillis() % 1000000) + "-" + (1000 + new Random().nextInt(9000));

        Order order = new Order();
        order.setId(orderId);
        order.setUserId(userId);
        order.setCustomerName(customerName);
        order.setCustomerEmail(customerEmail);
        order.setCustomerPhone(customerPhone);
        order.setShippingStreet(addressDto.getStreet());
        order.setShippingCity(addressDto.getCity());
        order.setShippingState(addressDto.getState() != null ? addressDto.getState() : "");
        order.setShippingPincode(addressDto.getPincode());
        order.setPaymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "Cash on Delivery");
        order.setPaymentStatus("Cash on Delivery".equalsIgnoreCase(order.getPaymentMethod()) ? "Pending" : "Paid");
        order.setOrderStatus("Confirmed");
        order.setSubtotal(subtotal);
        order.setDiscount(discount);
        order.setDeliveryCharge(deliveryCharge);
        order.setTotalAmount(totalAmount);

        Order savedOrder = orderRepository.save(order);

        List<OrderItem> savedItems = new ArrayList<>();
        for (CreateOrderRequest.OrderItemDto itemDto : orderItemsData) {
            OrderItem orderItem = new OrderItem();
            orderItem.setId("item_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12));
            orderItem.setOrder(savedOrder);
            orderItem.setProductId(itemDto.getProductId());
            orderItem.setProductName(itemDto.getName() != null ? itemDto.getName() : "Product Item");
            orderItem.setBrand(itemDto.getBrand() != null ? itemDto.getBrand() : "");
            orderItem.setImage(itemDto.getImage());
            BigDecimal price = itemDto.getPrice() != null ? itemDto.getPrice() : BigDecimal.ZERO;
            int qty = itemDto.getQuantity() != null ? itemDto.getQuantity() : 1;
            orderItem.setPrice(price);
            orderItem.setQuantity(qty);
            orderItem.setTotalPrice(price.multiply(BigDecimal.valueOf(qty)));

            savedItems.add(orderItemRepository.save(orderItem));

            // Decrement inventory stock on product-service
            decrementProductStock(itemDto.getProductId(), qty);
        }

        savedOrder.setItems(savedItems);

        // Clear cart
        if (userCartOpt.isPresent()) {
            Cart cart = userCartOpt.get();
            cart.getItems().clear();
            cartRepository.save(cart);
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Order placed successfully!", savedOrder));
    }

    public ResponseEntity<?> getMyOrders(String userId) {
        List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return ResponseEntity.ok(ApiResponse.success("User orders retrieved successfully", orders));
    }

    public ResponseEntity<?> getOrderById(String orderId, String userId, String role) {
        Optional<Order> orderOpt = orderRepository.findById(orderId);
        if (orderOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Order not found"));
        }

        Order order = orderOpt.get();
        if (!order.getUserId().equals(userId) && !"ADMIN".equalsIgnoreCase(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Unauthorized to view this order"));
        }

        return ResponseEntity.ok(ApiResponse.success("Order retrieved successfully", order));
    }

    public ResponseEntity<?> updateOrderStatus(String orderId, String status) {
        List<String> validStatuses = Arrays.asList("Pending", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled");
        if (status == null || !validStatuses.contains(status)) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Invalid status. Valid statuses: " + String.join(", ", validStatuses)));
        }

        Optional<Order> orderOpt = orderRepository.findById(orderId);
        if (orderOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Order not found"));
        }

        Order order = orderOpt.get();
        order.setOrderStatus(status);
        Order updated = orderRepository.save(order);

        return ResponseEntity.ok(ApiResponse.success("Order status updated to " + status, updated));
    }

    public ResponseEntity<?> getAllOrdersAdmin(String status, String search) {
        List<Order> orders;
        if ((status != null && !status.isBlank()) || (search != null && !search.isBlank())) {
            orders = orderRepository.searchOrdersAdmin(
                    status != null && !status.isBlank() ? status.trim() : null,
                    search != null && !search.isBlank() ? search.trim() : null
            );
        } else {
            orders = orderRepository.findAllByOrderByCreatedAtDesc();
        }

        return ResponseEntity.ok(ApiResponse.success("All orders retrieved", orders));
    }

    public ResponseEntity<?> getOrderStatsAdmin() {
        List<Order> allOrders = orderRepository.findAllByOrderByCreatedAtDesc();
        List<User> allUsers = userRepository.findAll();

        long customersCount = allUsers.stream().filter(u -> "CUSTOMER".equalsIgnoreCase(u.getRole())).count();
        long totalOrders = allOrders.size();

        BigDecimal totalRevenue = allOrders.stream()
                .filter(o -> !"Cancelled".equalsIgnoreCase(o.getOrderStatus()))
                .map(o -> o.getTotalAmount() != null ? o.getTotalAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<Order> recentOrders = allOrders.stream().limit(5).collect(Collectors.toList());

        Map<String, Long> statusCounts = allOrders.stream()
                .collect(Collectors.groupingBy(Order::getOrderStatus, Collectors.counting()));

        OrderStatsResponse stats = new OrderStatsResponse(totalOrders, totalRevenue, customersCount, recentOrders, statusCounts);

        return ResponseEntity.ok(ApiResponse.success("Admin order stats retrieved", stats));
    }
}
