package com.shopvibe.userorder.repository;

import com.shopvibe.userorder.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, String> {
    List<Order> findByUserIdOrderByCreatedAtDesc(String userId);

    @Query("SELECT o FROM Order o WHERE " +
           "(:status IS NULL OR LOWER(o.orderStatus) = LOWER(:status)) AND " +
           "(:search IS NULL OR LOWER(o.id) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(o.customerName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(o.customerEmail) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY o.createdAt DESC")
    List<Order> searchOrdersAdmin(@Param("status") String status, @Param("search") String search);

    List<Order> findAllByOrderByCreatedAtDesc();
}
