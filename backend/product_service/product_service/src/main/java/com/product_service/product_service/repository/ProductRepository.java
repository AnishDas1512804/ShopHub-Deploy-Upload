package com.product_service.product_service.repository;

import com.product_service.product_service.config.SecurityConfig;
import com.product_service.product_service.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long>{

    Optional<Product> findByProductName(String productName);

    List<Product> findByCategory(String category);

    List<Product> findByBrand(String brand);

    List<Product> findByProductNameContainingIgnoreCase(String keyword);

    List<Product> findByActiveTrue();
}
