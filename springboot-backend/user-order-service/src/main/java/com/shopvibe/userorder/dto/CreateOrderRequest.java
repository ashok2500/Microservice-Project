package com.shopvibe.userorder.dto;

import java.math.BigDecimal;
import java.util.List;

public class CreateOrderRequest {
    private ShippingAddressDto shippingAddress;
    private String paymentMethod;
    private List<OrderItemDto> items;
    private BigDecimal discount;
    private BigDecimal deliveryCharge;

    public CreateOrderRequest() {}

    public ShippingAddressDto getShippingAddress() { return shippingAddress; }
    public void setShippingAddress(ShippingAddressDto shippingAddress) { this.shippingAddress = shippingAddress; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public List<OrderItemDto> getItems() { return items; }
    public void setItems(List<OrderItemDto> items) { this.items = items; }

    public BigDecimal getDiscount() { return discount; }
    public void setDiscount(BigDecimal discount) { this.discount = discount; }

    public BigDecimal getDeliveryCharge() { return deliveryCharge; }
    public void setDeliveryCharge(BigDecimal deliveryCharge) { this.deliveryCharge = deliveryCharge; }

    public static class ShippingAddressDto {
        private String fullName;
        private String phone;
        private String street;
        private String city;
        private String state;
        private String pincode;

        public ShippingAddressDto() {}

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }

        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }

        public String getStreet() { return street; }
        public void setStreet(String street) { this.street = street; }

        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }

        public String getState() { return state; }
        public void setState(String state) { this.state = state; }

        public String getPincode() { return pincode; }
        public void setPincode(String pincode) { this.pincode = pincode; }
    }

    public static class OrderItemDto {
        private String productId;
        private String name;
        private String productName;
        private String brand;
        private String image;
        private BigDecimal price;
        private Integer quantity;

        public OrderItemDto() {}

        public String getProductId() { return productId; }
        public void setProductId(String productId) { this.productId = productId; }

        public String getName() { return name != null ? name : productName; }
        public void setName(String name) { this.name = name; }

        public String getProductName() { return productName != null ? productName : name; }
        public void setProductName(String productName) { this.productName = productName; }

        public String getBrand() { return brand; }
        public void setBrand(String brand) { this.brand = brand; }

        public String getImage() { return image; }
        public void setImage(String image) { this.image = image; }

        public BigDecimal getPrice() { return price; }
        public void setPrice(BigDecimal price) { this.price = price; }

        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }
    }
}
