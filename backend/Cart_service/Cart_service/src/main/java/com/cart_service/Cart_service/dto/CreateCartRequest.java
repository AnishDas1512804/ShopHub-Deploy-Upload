package com.cart_service.Cart_service.dto;

import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateCartRequest {

    @NotNull(message = "User Id is required")
    private Long userId;
}
