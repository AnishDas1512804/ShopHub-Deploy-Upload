package com.product_service.product_service.client;

import com.product_service.product_service.dto.CreateInventoryRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "inventory-service")
public interface InventoryClient {

    @PostMapping("/inventory")
    Object createInventory(@RequestBody CreateInventoryRequest request);
}
