package com.cart_service.Cart_service.service;

import com.cart_service.Cart_service.dto.AddCartItemRequest;
import com.cart_service.Cart_service.dto.CartResponse;
import com.cart_service.Cart_service.dto.CreateCartRequest;
import com.cart_service.Cart_service.dto.UpdateCartItemRequest;

public interface CartService {

    CartResponse createCart(CreateCartRequest request);

    CartResponse getCartByUserId(Long userId);

    CartResponse addItem(Long cartId, AddCartItemRequest request);

    CartResponse updateItem(Long cartItemId, UpdateCartItemRequest request);

    CartResponse removeItem(Long cartItemId);

    void clearCart(Long cartId);
}
