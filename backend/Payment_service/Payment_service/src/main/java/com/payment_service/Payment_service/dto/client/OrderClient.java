package com.payment_service.Payment_service.dto.client;


import com.payment_service.Payment_service.dto.UpdatePaymentStatusRequest;
import com.payment_service.Payment_service.dto.external.OrderResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "order-service")
public interface OrderClient {

    @GetMapping("/orders/{id}")
    OrderResponse getOrderById(@PathVariable("id") Long id);

    @PutMapping("/orders/{id}/payment")
    OrderResponse updatePaymentStatus(
            @PathVariable("id") Long id,
            @RequestBody UpdatePaymentStatusRequest request
    );
}
