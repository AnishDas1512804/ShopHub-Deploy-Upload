package com.cart_service.Cart_service.dto;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartResponse {

    private Long cartId;

    private Long  userId;

    private BigDecimal totalAmount;

    private List<CartItemResponse> cartItems;
}
