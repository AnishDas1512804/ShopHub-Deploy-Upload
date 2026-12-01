package com.cart_service.Cart_service.controller;

import com.cart_service.Cart_service.dto.AddCartItemRequest;
import com.cart_service.Cart_service.dto.CartResponse;
import com.cart_service.Cart_service.dto.CreateCartRequest;
import com.cart_service.Cart_service.dto.UpdateCartItemRequest;
import com.cart_service.Cart_service.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/carts")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @PostMapping
    public ResponseEntity<CartResponse> createCart(
            @Valid @RequestBody CreateCartRequest request){

        return new ResponseEntity<>(
                cartService.createCart(request), HttpStatus.CREATED
        );
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<CartResponse> getCartByUserId(@PathVariable Long userId){

        return ResponseEntity.ok(cartService.getCartByUserId(userId));
    }

    @PostMapping("/{cartId}/items")
    public ResponseEntity<CartResponse> addItem(
            @PathVariable Long cartId,
            @Valid @RequestBody AddCartItemRequest request){

        return ResponseEntity.ok(cartService.addItem(cartId, request));
    }

    @PutMapping("/items/{cartItemId}")
    public ResponseEntity<CartResponse> updateItem(
            @PathVariable Long cartItemId,
            @Valid @RequestBody UpdateCartItemRequest request
    ){
        return ResponseEntity.ok(cartService.updateItem(cartItemId, request));
    }

    @DeleteMapping("/items/{cartItemId}")
    public ResponseEntity<CartResponse> removeItem(
            @PathVariable Long cartItemId
    ){
        return ResponseEntity.ok(cartService.removeItem(cartItemId));
    }

    @DeleteMapping("/{cartId}")
    public ResponseEntity<String> removeCart(
            @PathVariable Long cartId
    ){
        cartService.clearCart(cartId);
        return ResponseEntity.ok("Cart cleared successfully");
    }
}
