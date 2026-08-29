package com.shopvibe.userorder.dto;

import java.math.BigDecimal;

public class AddToCartRequest {
    private String productId;
    private String name;
    private BigDecimal price;
    private BigDecimal discountPrice;
    private String image;
    private String brand;
    private Integer quantity = 1;
    private Integer stock;

    public AddToCartRequest() {}

    public String getProductId() { return productId; }
    public void setProductId(String productId) { this.productId = productId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public BigDecimal getDiscountPrice() { return discountPrice; }
    public void setDiscountPrice(BigDecimal discountPrice) { this.discountPrice = discountPrice; }

    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }

    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }
}
