package com.order_service.Order_service.dto;

import com.order_service.Order_service.entity.OrderStatus;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateOrderStatusRequest {

    @NotNull(message = "Order status is reuired")
    private OrderStatus orderStatus;
}
