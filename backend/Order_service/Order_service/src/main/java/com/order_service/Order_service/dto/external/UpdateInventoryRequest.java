package com.order_service.Order_service.dto.external;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateInventoryRequest {

    private Integer availableQuantity;

    private Integer reservedQuantity;

    private String status;

    private String warehouseLocation;
}