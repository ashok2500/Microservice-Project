package com.shopvibe.productadmin.repository;

import com.shopvibe.productadmin.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, String>, JpaSpecificationExecutor<Product> {
    List<Product> findByCategoryId(String categoryId);
    List<Product> findByCategoryIdAndIdNot(String categoryId, String id);
    List<Product> findByStockLessThanEqual(Integer stock);
}
