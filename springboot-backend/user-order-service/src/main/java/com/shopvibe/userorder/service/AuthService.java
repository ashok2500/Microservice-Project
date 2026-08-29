package com.shopvibe.userorder.service;

import com.shopvibe.userorder.dto.LoginRequest;
import com.shopvibe.userorder.dto.RegisterRequest;
import com.shopvibe.userorder.entity.User;
import com.shopvibe.userorder.repository.UserRepository;
import com.shopvibe.userorder.util.ApiResponse;
import com.shopvibe.userorder.util.JwtUtil;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public ResponseEntity<?> register(RegisterRequest request) {
        if (request.getName() == null || request.getEmail() == null || request.getPassword() == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Name, email, and password are required"));
        }

        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(ApiResponse.error("A user with this email address already exists"));
        }

        String userId = "usr_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        String passwordHash = passwordEncoder.encode(request.getPassword());

        User newUser = new User(
                userId,
                request.getName().trim(),
                email,
                passwordHash,
                request.getPhone() != null ? request.getPhone().trim() : "",
                "CUSTOMER"
        );

        userRepository.save(newUser);

        String token = jwtUtil.generateToken(newUser.getId(), newUser.getEmail(), newUser.getName(), newUser.getRole());

        Map<String, Object> data = new HashMap<>();
        data.put("user", newUser);
        data.put("token", token);

        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Account registered successfully", data));
    }

    public ResponseEntity<?> login(LoginRequest request) {
        if (request.getEmail() == null || request.getPassword() == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Email and password are required"));
        }

        String email = request.getEmail().trim().toLowerCase();
        Optional<User> userOpt = userRepository.findByEmailIgnoreCase(email);

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(ApiResponse.error("Invalid email or password credentials"));
        }

        User user = userOpt.get();
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(ApiResponse.error("Invalid email or password credentials"));
        }

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getName(), user.getRole());

        Map<String, Object> data = new HashMap<>();
        data.put("user", user);
        data.put("token", token);

        return ResponseEntity.ok(ApiResponse.success("Logged in successfully", data));
    }

    public ResponseEntity<?> getCurrentUser(String userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("User not found"));
        }
        return ResponseEntity.ok(ApiResponse.success("User profile retrieved", userOpt.get()));
    }
}
