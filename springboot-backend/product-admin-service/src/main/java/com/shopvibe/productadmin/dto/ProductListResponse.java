package com.shopvibe.productadmin.dto;

import com.shopvibe.productadmin.entity.Product;
import java.math.BigDecimal;
import java.util.List;

public class ProductListResponse {
    private List<Product> products;
    private PaginationDto pagination;
    private MetaDto meta;

    public ProductListResponse() {}

    public ProductListResponse(List<Product> products, PaginationDto pagination, MetaDto meta) {
        this.products = products;
        this.pagination = pagination;
        this.meta = meta;
    }

    public List<Product> getProducts() { return products; }
    public void setProducts(List<Product> products) { this.products = products; }

    public PaginationDto getPagination() { return pagination; }
    public void setPagination(PaginationDto pagination) { this.pagination = pagination; }

    public MetaDto getMeta() { return meta; }
    public void setMeta(MetaDto meta) { this.meta = meta; }

    public static class PaginationDto {
        private int total;
        private int page;
        private int limit;
        private int totalPages;
        private boolean hasNext;
        private boolean hasPrev;

        public PaginationDto() {}

        public PaginationDto(int total, int page, int limit, int totalPages, boolean hasNext, boolean hasPrev) {
            this.total = total;
            this.page = page;
            this.limit = limit;
            this.totalPages = totalPages;
            this.hasNext = hasNext;
            this.hasPrev = hasPrev;
        }

        public int getTotal() { return total; }
        public void setTotal(int total) { this.total = total; }

        public int getPage() { return page; }
        public void setPage(int page) { this.page = page; }

        public int getLimit() { return limit; }
        public void setLimit(int limit) { this.limit = limit; }

        public int getTotalPages() { return totalPages; }
        public void setTotalPages(int totalPages) { this.totalPages = totalPages; }

        public boolean isHasNext() { return hasNext; }
        public void setHasNext(boolean hasNext) { this.hasNext = hasNext; }

        public boolean isHasPrev() { return hasPrev; }
        public void setHasPrev(boolean hasPrev) { this.hasPrev = hasPrev; }
    }

    public static class MetaDto {
        private List<String> brands;
        private BigDecimal minPrice;
        private BigDecimal maxPrice;

        public MetaDto() {}

        public MetaDto(List<String> brands, BigDecimal minPrice, BigDecimal maxPrice) {
            this.brands = brands;
            this.minPrice = minPrice;
            this.maxPrice = maxPrice;
        }

        public List<String> getBrands() { return brands; }
        public void setBrands(List<String> brands) { this.brands = brands; }

        public BigDecimal getMinPrice() { return minPrice; }
        public void setMinPrice(BigDecimal minPrice) { this.minPrice = minPrice; }

        public BigDecimal getMaxPrice() { return maxPrice; }
        public void setMaxPrice(BigDecimal maxPrice) { this.maxPrice = maxPrice; }
    }
}
