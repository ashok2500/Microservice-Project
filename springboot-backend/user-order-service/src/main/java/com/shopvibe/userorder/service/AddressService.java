package com.shopvibe.userorder.service;

import com.shopvibe.userorder.dto.AddressRequest;
import com.shopvibe.userorder.entity.Address;
import com.shopvibe.userorder.repository.AddressRepository;
import com.shopvibe.userorder.util.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class AddressService {

    private final AddressRepository addressRepository;

    public AddressService(AddressRepository addressRepository) {
        this.addressRepository = addressRepository;
    }

    public ResponseEntity<?> getAddresses(String userId) {
        List<Address> addresses = addressRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return ResponseEntity.ok(ApiResponse.success("Addresses retrieved successfully", addresses));
    }

    @Transactional
    public ResponseEntity<?> createAddress(String userId, AddressRequest request) {
        if (request.getFullName() == null || request.getStreet() == null ||
                request.getCity() == null || request.getState() == null || request.getPincode() == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Full name, street, city, state, and pincode are required"));
        }

        if (Boolean.TRUE.equals(request.getIsDefault())) {
            List<Address> userAddresses = addressRepository.findByUserId(userId);
            for (Address addr : userAddresses) {
                if (Boolean.TRUE.equals(addr.getIsDefault())) {
                    addr.setIsDefault(false);
                    addressRepository.save(addr);
                }
            }
        }

        Address address = new Address();
        address.setId("addr_" + UUID.randomUUID().toString().replace("-", "").substring(0, 10));
        address.setUserId(userId);
        address.setFullName(request.getFullName().trim());
        address.setPhone(request.getPhone() != null ? request.getPhone().trim() : "");
        address.setStreet(request.getStreet().trim());
        address.setCity(request.getCity().trim());
        address.setState(request.getState().trim());
        address.setPincode(request.getPincode().trim());
        address.setIsDefault(Boolean.TRUE.equals(request.getIsDefault()));

        Address saved = addressRepository.save(address);

        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Address added successfully", saved));
    }

    @Transactional
    public ResponseEntity<?> updateAddress(String userId, String addressId, AddressRequest request) {
        Optional<Address> addrOpt = addressRepository.findById(addressId);
        if (addrOpt.isEmpty() || !addrOpt.get().getUserId().equals(userId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Address not found or unauthorized"));
        }

        Address address = addrOpt.get();

        if (Boolean.TRUE.equals(request.getIsDefault())) {
            List<Address> userAddresses = addressRepository.findByUserId(userId);
            for (Address addr : userAddresses) {
                if (!addr.getId().equals(addressId) && Boolean.TRUE.equals(addr.getIsDefault())) {
                    addr.setIsDefault(false);
                    addressRepository.save(addr);
                }
            }
        }

        if (request.getFullName() != null) address.setFullName(request.getFullName().trim());
        if (request.getPhone() != null) address.setPhone(request.getPhone().trim());
        if (request.getStreet() != null) address.setStreet(request.getStreet().trim());
        if (request.getCity() != null) address.setCity(request.getCity().trim());
        if (request.getState() != null) address.setState(request.getState().trim());
        if (request.getPincode() != null) address.setPincode(request.getPincode().trim());
        if (request.getIsDefault() != null) address.setIsDefault(request.getIsDefault());

        Address updated = addressRepository.save(address);

        return ResponseEntity.ok(ApiResponse.success("Address updated successfully", updated));
    }

    public ResponseEntity<?> deleteAddress(String userId, String addressId) {
        Optional<Address> addrOpt = addressRepository.findById(addressId);
        if (addrOpt.isEmpty() || !addrOpt.get().getUserId().equals(userId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Address not found or unauthorized"));
        }

        addressRepository.deleteById(addressId);

        return ResponseEntity.ok(ApiResponse.success("Address deleted successfully", null));
    }
}
