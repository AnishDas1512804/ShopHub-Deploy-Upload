package com.product_service.product_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateInventoryRequest {

    private Long productId;
    private Integer availableQuantity;
    private Integer reservedQuantity;
    private String warehouseLocation;
    private String status;
}
