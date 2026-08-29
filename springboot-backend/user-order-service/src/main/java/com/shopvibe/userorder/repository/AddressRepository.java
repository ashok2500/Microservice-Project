package com.shopvibe.userorder.repository;

import com.shopvibe.userorder.entity.Address;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AddressRepository extends JpaRepository<Address, String> {
    List<Address> findByUserIdOrderByCreatedAtDesc(String userId);
    List<Address> findByUserId(String userId);
}
