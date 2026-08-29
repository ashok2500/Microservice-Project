package com.shopvibe.productadmin.dto;

public class StockUpdateRequest {
    private Integer stock;
    private Integer decrement;
    private Integer increment;

    public StockUpdateRequest() {}

    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }

    public Integer getDecrement() { return decrement; }
    public void setDecrement(Integer decrement) { this.decrement = decrement; }

    public Integer getIncrement() { return increment; }
    public void setIncrement(Integer increment) { this.increment = increment; }
}
