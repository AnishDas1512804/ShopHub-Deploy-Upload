
package com.order_service.Order_service.dto.Client;

import com.order_service.Order_service.dto.external.InventoryResponse;
import com.order_service.Order_service.dto.external.UpdateInventoryRequest;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "inventory-service")
public interface InventoryClient {

    @GetMapping("/inventory/product/{productId}")
    InventoryResponse getInventoryByProductId(
            @PathVariable("productId") Long productId
    );

    @PutMapping("/inventory/{id}")
    InventoryResponse updateInventory(
            @PathVariable("id") Long id,
            @RequestBody UpdateInventoryRequest request
    );
}
