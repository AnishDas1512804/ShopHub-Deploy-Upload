package com.order_service.Order_service.dto.Client;

import com.order_service.Order_service.dto.external.CartResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "cart-service")
public interface CartClient {

    @GetMapping("/carts/user/{userId}")
    CartResponse getCartByUserId(@PathVariable Long userId);
}
