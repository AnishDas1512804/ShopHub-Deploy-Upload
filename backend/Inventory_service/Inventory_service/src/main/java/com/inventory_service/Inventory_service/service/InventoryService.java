package com.inventory_service.Inventory_service.service;

import com.inventory_service.Inventory_service.dto.CreateInventoryRequest;
import com.inventory_service.Inventory_service.dto.InventoryResponse;
import com.inventory_service.Inventory_service.dto.UpdateInventoryRequest;

import java.util.List;

public interface InventoryService {

    InventoryResponse addInventory(CreateInventoryRequest request);

    InventoryResponse getInventoryById(Long id);

    InventoryResponse getInventoryByProductId(Long productId);

    List<InventoryResponse> getAllInventories();

    List<InventoryResponse> getInventoryByStatus(String status);

    List<InventoryResponse> getInventoryByWarehouse(String warehouseLocation);

    InventoryResponse updateInventory(Long id, UpdateInventoryRequest request);

    void deleteInventory(Long id);
}