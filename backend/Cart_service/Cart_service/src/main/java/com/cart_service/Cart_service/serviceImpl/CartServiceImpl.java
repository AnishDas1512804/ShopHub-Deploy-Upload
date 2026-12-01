package com.cart_service.Cart_service.serviceImpl;

import com.cart_service.Cart_service.client.ProductClient;
import com.cart_service.Cart_service.dto.*;
import com.cart_service.Cart_service.dto.external.ProductResponse;
import com.cart_service.Cart_service.entity.Cart;
import com.cart_service.Cart_service.entity.CartItem;
import com.cart_service.Cart_service.exception.CartNotFoundException;
import com.cart_service.Cart_service.repository.CartItemRepository;
import com.cart_service.Cart_service.repository.CartRepository;
import com.cart_service.Cart_service.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductClient productClient;



    @Override
    public CartResponse getCartByUserId(Long userId) {

        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() ->
                        new CartNotFoundException("Cart not found for user id: " + userId));

        return mapToResponse(cart);
    }

    @Override
    public CartResponse createCart(CreateCartRequest request){

        if(cartRepository.existsByUserId(request.getUserId())){
            throw new RuntimeException("Cart already exists for thos user.");
        }

        Cart cart = Cart.builder()
                .userId(request.getUserId())
                .totalAmount(BigDecimal.ZERO)
                .cartItems(new ArrayList<>())
                .build();

        Cart savedCart = cartRepository.save(cart);

        return mapToResponse(savedCart);
    }

    @Override
    public CartResponse addItem(Long cartId, AddCartItemRequest request) {

        Cart cart = cartRepository.findById(cartId)
                .orElseThrow(() -> new CartNotFoundException("Cart not found"));

        ProductResponse product = productClient.getProductById(request.getProductId());

        CartItem cartItem = cartItemRepository
                .findByCartCartIdAndProductId(cartId, request.getProductId())
                .orElse(null);

        if (cartItem != null) {

            cartItem.setQuantity(cartItem.getQuantity() + request.getQuantity());

            cartItem.setSubtotal(
                    product.getPrice().multiply(
                            BigDecimal.valueOf(cartItem.getQuantity())
                    )
            );

        } else {

            cartItem = CartItem.builder()
                    .cart(cart)
                    .productId(product.getProductId())
                    .quantity(request.getQuantity())
                    .price(product.getPrice())
                    .subtotal(
                            product.getPrice().multiply(
                                    BigDecimal.valueOf(request.getQuantity())
                            )
                    )
                    .build();
        }

        cartItemRepository.save(cartItem);

        cart.setTotalAmount(calculateTotal(cart));

        cartRepository.save(cart);

        return mapToResponse(cart);
    }

    @Override
    public CartResponse updateItem(Long cartItemId,
                                   UpdateCartItemRequest request) {

        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException("Cart Item not found"));

        item.setQuantity(request.getQuantity());

        item.setSubtotal(
                item.getPrice().multiply(
                        BigDecimal.valueOf(request.getQuantity())
                )
        );

        cartItemRepository.save(item);

        Cart cart = item.getCart();

        cart.setTotalAmount(calculateTotal(cart));

        cartRepository.save(cart);

        return mapToResponse(cart);
    }


    @Override
    @Transactional
    public CartResponse removeItem(Long cartItemId) {

        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() ->
                        new RuntimeException("Cart Item not found"));

        Cart cart = item.getCart();

        cart.getCartItems().remove(item);

        cart.setTotalAmount(calculateTotal(cart));

        cartRepository.save(cart);

        return mapToResponse(cart);
    }



    @Override
    @Transactional
    public void clearCart(Long cartId) {

        Cart cart = cartRepository.findById(cartId)
                .orElseThrow(() ->
                        new CartNotFoundException("Cart not found"));

        cart.getCartItems().clear();

        cart.setTotalAmount(BigDecimal.ZERO);

        cartRepository.save(cart);
    }


    private BigDecimal calculateTotal(Cart cart) {

        return cartItemRepository.findByCartCartId(cart.getCartId())
                .stream()
                .map(CartItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private CartResponse mapToResponse(Cart cart) {

        return CartResponse.builder()
                .cartId(cart.getCartId())
                .userId(cart.getUserId())
                .totalAmount(cart.getTotalAmount())
                .cartItems(
                        cartItemRepository.findByCartCartId(cart.getCartId())
                                .stream()
                                .map(this::mapItemToResponse)
                                .toList()
                )
                .build();
    }

    private CartItemResponse mapItemToResponse(CartItem item) {

        return CartItemResponse.builder()
                .cartItemId(item.getCartItemId())
                .productId(item.getProductId())
                .quantity(item.getQuantity())
                .price(item.getPrice())
                .subtotal(item.getSubtotal())
                .build();
    }
}
