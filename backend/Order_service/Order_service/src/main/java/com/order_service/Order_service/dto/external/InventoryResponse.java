package com.order_service.Order_service.dto.external;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InventoryResponse {

    private Long inventoryId;
    private Long productId;
    private Integer availableQuantity;
    private Integer reservedQuantity;
    private String warehouseLocation;
    private String status;
}
