package com.shopvibe.userorder.dto;

import com.shopvibe.userorder.entity.CartItem;
import java.math.BigDecimal;
import java.util.List;

public class CartSummaryResponse {
    private String cartId;
    private List<CartItem> items;
    private int totalItems;
    private BigDecimal subtotal;
    private BigDecimal discount;
    private BigDecimal deliveryCharge;
    private BigDecimal grandTotal;

    public CartSummaryResponse() {}

    public static CartSummaryResponse calculate(String cartId, List<CartItem> items) {
        CartSummaryResponse response = new CartSummaryResponse();
        response.setCartId(cartId);
        response.setItems(items);

        int totalItemsCount = 0;
        BigDecimal sub = BigDecimal.ZERO;

        for (CartItem item : items) {
            totalItemsCount += (item.getQuantity() != null ? item.getQuantity() : 1);
            BigDecimal price = item.getPrice() != null ? item.getPrice() : BigDecimal.ZERO;
            sub = sub.add(price.multiply(BigDecimal.valueOf(item.getQuantity() != null ? item.getQuantity() : 1)));
        }

        response.setTotalItems(totalItemsCount);
        response.setSubtotal(sub);

        // 10% discount on orders > ₹5000
        BigDecimal disc = BigDecimal.ZERO;
        if (sub.compareTo(BigDecimal.valueOf(5000)) > 0) {
            disc = sub.multiply(BigDecimal.valueOf(0.10)).setScale(0, java.math.RoundingMode.HALF_UP);
        }
        response.setDiscount(disc);

        // Free delivery over ₹999
        BigDecimal del = BigDecimal.ZERO;
        if (sub.compareTo(BigDecimal.valueOf(999)) <= 0 && sub.compareTo(BigDecimal.ZERO) > 0) {
            del = BigDecimal.valueOf(99);
        }
        response.setDeliveryCharge(del);

        BigDecimal grand = sub.subtract(disc).add(del);
        if (grand.compareTo(BigDecimal.ZERO) < 0) grand = BigDecimal.ZERO;
        response.setGrandTotal(grand);

        return response;
    }

    public String getCartId() { return cartId; }
    public void setCartId(String cartId) { this.cartId = cartId; }

    public List<CartItem> getItems() { return items; }
    public void setItems(List<CartItem> items) { this.items = items; }

    public int getTotalItems() { return totalItems; }
    public void setTotalItems(int totalItems) { this.totalItems = totalItems; }

    public BigDecimal getSubtotal() { return subtotal; }
    public void setSubtotal(BigDecimal subtotal) { this.subtotal = subtotal; }

    public BigDecimal getDiscount() { return discount; }
    public void setDiscount(BigDecimal discount) { this.discount = discount; }

    public BigDecimal getDeliveryCharge() { return deliveryCharge; }
    public void setDeliveryCharge(BigDecimal deliveryCharge) { this.deliveryCharge = deliveryCharge; }

    public BigDecimal getGrandTotal() { return grandTotal; }
    public void setGrandTotal(BigDecimal grandTotal) { this.grandTotal = grandTotal; }
}
