package com.product_service.product_service.service;

import com.product_service.product_service.dto.CreateProductRequest;
import com.product_service.product_service.dto.ProductResponse;
import com.product_service.product_service.dto.UpdateProductRequest;

import java.util.List;

public interface ProductService {

    ProductResponse addProduct(CreateProductRequest request);

    ProductResponse getProductById(Long id);

    List<ProductResponse> getAllProducts();

    ProductResponse updateProduct(Long id, UpdateProductRequest request);

    void deleteProduct(Long id);

    List<ProductResponse> getProductsByCategory(String category);

    List<ProductResponse> searchProduct(String keyword);
}
