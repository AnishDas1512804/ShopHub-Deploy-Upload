package com.order_service.Order_service.service;

import com.order_service.Order_service.dto.Client.CartClient;
import com.order_service.Order_service.dto.Client.InventoryClient;
import com.order_service.Order_service.dto.Client.ProductClient;
import com.order_service.Order_service.dto.Client.UserClient;
import com.order_service.Order_service.dto.external.*;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ExternalServiceClient {

    private final UserClient userClient;
    private final CartClient cartClient;
    private final ProductClient productClient;
    private final InventoryClient inventoryClient;

    @CircuitBreaker(name = "userService", fallbackMethod = "userFallback")
    public UserResponse getUser(Long userId) {
        return userClient.getUserById(userId);
    }

    @CircuitBreaker(name = "cartService", fallbackMethod = "cartFallback")
    public CartResponse getCart(Long userId) {
        return cartClient.getCartByUserId(userId);
    }

    @CircuitBreaker(name = "productService", fallbackMethod = "productFallback")
    public ProductResponse getProduct(Long productId) {
        return productClient.getProductById(productId);
    }

    // No Circuit Breaker for Inventory
    public InventoryResponse getInventory(Long productId) {
        return inventoryClient.getInventoryByProductId(productId);
    }

    public InventoryResponse updateInventory(
            Long inventoryId,
            UpdateInventoryRequest request) {

        return inventoryClient.updateInventory(inventoryId, request);
    }

    public UserResponse userFallback(Long userId, Throwable ex) {
        ex.printStackTrace();
        throw new RuntimeException(
                "User Service call failed: " + ex.getMessage()
        );
    }

    public CartResponse cartFallback(Long userId, Throwable ex) {
        throw new RuntimeException("Cart Service is currently unavailable.");
    }

    public ProductResponse productFallback(Long productId, Throwable ex) {
        throw new RuntimeException("Product Service is currently unavailable.");
    }
}