package com.shopvibe.productadmin.service;

import com.shopvibe.productadmin.dto.CategoryRequest;
import com.shopvibe.productadmin.entity.Category;
import com.shopvibe.productadmin.entity.Product;
import com.shopvibe.productadmin.repository.CategoryRepository;
import com.shopvibe.productadmin.repository.ProductRepository;
import com.shopvibe.productadmin.util.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public CategoryService(CategoryRepository categoryRepository, ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    public ResponseEntity<?> getCategories() {
        List<Category> categories = categoryRepository.findAll();
        List<Product> products = productRepository.findAll();

        for (Category cat : categories) {
            long count = products.stream().filter(p -> cat.getId().equals(p.getCategoryId())).count();
            cat.setProductCount((int) count);
        }

        return ResponseEntity.ok(ApiResponse.success("Categories retrieved successfully", categories));
    }

    public ResponseEntity<?> getCategoryById(String id) {
        Optional<Category> catOpt = categoryRepository.findById(id);
        if (catOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Category not found"));
        }

        Category category = catOpt.get();
        long count = productRepository.findByCategoryId(category.getId()).size();
        category.setProductCount((int) count);

        return ResponseEntity.ok(ApiResponse.success("Category retrieved successfully", category));
    }

    @Transactional
    public ResponseEntity<?> createCategory(CategoryRequest request) {
        if (request.getName() == null || request.getName().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Category name is required"));
        }

        String name = request.getName().trim();
        String slug = name.toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");

        Category category = new Category();
        category.setId("cat_" + UUID.randomUUID().toString().replace("-", "").substring(0, 10));
        category.setName(name);
        category.setSlug(slug);
        category.setDescription(request.getDescription() != null ? request.getDescription().trim() : "");
        category.setImage(request.getImage() != null ? request.getImage() : "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80");

        Category saved = categoryRepository.save(category);

        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Category created successfully", saved));
    }

    @Transactional
    public ResponseEntity<?> updateCategory(String id, CategoryRequest request) {
        Optional<Category> catOpt = categoryRepository.findById(id);
        if (catOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Category not found"));
        }

        Category category = catOpt.get();
        if (request.getName() != null && !request.getName().trim().isEmpty()) {
            String newName = request.getName().trim();
            String slug = newName.toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
            category.setName(newName);
            category.setSlug(slug);

            // Update category name on all products belonging to this category
            List<Product> products = productRepository.findByCategoryId(id);
            for (Product p : products) {
                p.setCategoryName(newName);
                productRepository.save(p);
            }
        }

        if (request.getDescription() != null) category.setDescription(request.getDescription().trim());
        if (request.getImage() != null) category.setImage(request.getImage());

        Category updated = categoryRepository.save(category);

        return ResponseEntity.ok(ApiResponse.success("Category updated successfully", updated));
    }

    @Transactional
    public ResponseEntity<?> deleteCategory(String id) {
        Optional<Category> catOpt = categoryRepository.findById(id);
        if (catOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Category not found"));
        }

        categoryRepository.deleteById(id);

        return ResponseEntity.ok(ApiResponse.success("Category deleted successfully", null));
    }
}
