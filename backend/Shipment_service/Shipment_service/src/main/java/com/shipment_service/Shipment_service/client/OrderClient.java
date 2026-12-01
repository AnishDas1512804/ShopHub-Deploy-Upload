package com.shipment_service.Shipment_service.client;

import com.shipment_service.Shipment_service.dto.external.OrderResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(
    name = "order-service",
    url = "${order.service.url}"
)
public interface OrderClient {

    @GetMapping("/orders/{orderId}")
    OrderResponse getOrderById(@PathVariable("orderId") Long orderId);
}
