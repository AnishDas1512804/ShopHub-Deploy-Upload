package com.cart_service.Cart_service.dto.external;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ProductResponse {

    private Long productId;

    private String productName;

    private String description;

    private BigDecimal price;

    private Integer quantity;

    private String category;

    private String brand;

    private String imageUrl;

    private Boolean active;
}
