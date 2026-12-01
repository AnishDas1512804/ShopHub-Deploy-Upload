package com.inventory_service.Inventory_service.dto;


import lombok.*;

@Getter
@Setter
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
