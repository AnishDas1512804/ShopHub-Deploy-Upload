package com.inventory_service.Inventory_service.dto;


import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateInventoryRequest {


    @NotNull(message = "Product ID is required")
    private Long productId;

    @NotNull(message = "Available quantity is required")
    @Min(value = 0, message = "Available quantity cannot be negative")
    private Integer availableQuantity;

    @Builder.Default
    private Integer reservedQuantity = 0;

    @NotBlank(message = "Warehouse location is required")
    private String warehouseLocation;

    @NotBlank(message = "Status is required")
    private String status;
}
