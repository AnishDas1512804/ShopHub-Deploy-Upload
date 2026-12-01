
package com.product_service.product_service.serviceImpl;

import com.product_service.product_service.client.InventoryClient;
import com.product_service.product_service.dto.CreateInventoryRequest;
import com.product_service.product_service.dto.CreateProductRequest;
import com.product_service.product_service.dto.ProductResponse;
import com.product_service.product_service.dto.UpdateProductRequest;
import com.product_service.product_service.entity.Product;
import com.product_service.product_service.exception.ProductNotFoundException;
import com.product_service.product_service.repository.ProductRepository;
import com.product_service.product_service.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final InventoryClient inventoryClient;

    @Override
    public ProductResponse addProduct(CreateProductRequest request) {

        Product product = Product.builder()
                .productName(request.getProductName())
                .description(request.getDescription())
                .price(request.getPrice())
                .quantity(request.getQuantity())
                .category(request.getCategory())
                .brand(request.getBrand())
                .imageUrl(request.getImageUrl())
                .active(true)
                .build();

        Product savedProduct = productRepository.save(product);

        try {

            CreateInventoryRequest inventoryRequest =
                    CreateInventoryRequest.builder()
                            .productId(savedProduct.getProductId())
                            .availableQuantity(100)
                            .reservedQuantity(0)
                            .warehouseLocation("Delhi Warehouse")
                            .status("AVAILABLE")
                            .build();

            inventoryClient.createInventory(inventoryRequest);

        } catch (Exception exception) {

            // Compensate by deleting the product if inventory creation fails.
            productRepository.deleteById(savedProduct.getProductId());

            throw new IllegalStateException(
                    "Product creation failed because inventory could not be created.",
                    exception
            );
        }

        return mapToResponse(savedProduct);
    }

    @Override
    public ProductResponse getProductById(Long id) {

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException("Product not found"));

        return mapToResponse(product);
    }

    @Override
    public List<ProductResponse> getAllProducts() {

        return productRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public ProductResponse updateProduct(Long id, UpdateProductRequest request) {

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException("Product not found"));

        product.setProductName(request.getProductName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setQuantity(request.getQuantity());
        product.setCategory(request.getCategory());
        product.setBrand(request.getBrand());
        product.setImageUrl(request.getImageUrl());
        product.setActive(request.getActive());

        Product updatedProduct = productRepository.save(product);

        return mapToResponse(updatedProduct);
    }

    @Override
    public void deleteProduct(Long id) {

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException("Product not found"));

        productRepository.delete(product);
    }

    @Override
    public List<ProductResponse> getProductsByCategory(String category) {

        return productRepository.findByCategory(category)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<ProductResponse> searchProduct(String keyword) {

        return productRepository.findByProductNameContainingIgnoreCase(keyword)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    private ProductResponse mapToResponse(Product product) {

        return ProductResponse.builder()
                .productId(product.getProductId())
                .productName(product.getProductName())
                .description(product.getDescription())
                .price(product.getPrice())
                .quantity(product.getQuantity())
                .category(product.getCategory())
                .brand(product.getBrand())
                .imageUrl(product.getImageUrl())
                .active(product.getActive())
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .build();
    }
}
