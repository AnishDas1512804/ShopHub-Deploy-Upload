package com.inventory_service.Inventory_service.serviceImpl;

import com.inventory_service.Inventory_service.dto.CreateInventoryRequest;
import com.inventory_service.Inventory_service.dto.InventoryResponse;
import com.inventory_service.Inventory_service.dto.UpdateInventoryRequest;
import com.inventory_service.Inventory_service.entity.Inventory;
import com.inventory_service.Inventory_service.exception.InventoryNotFoundException;
import com.inventory_service.Inventory_service.repository.InventoryRepository;
import com.inventory_service.Inventory_service.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InventoryServiceImpl implements InventoryService {

    private final InventoryRepository inventoryRepository;

    @Override
    public InventoryResponse addInventory(CreateInventoryRequest request) {

        Inventory inventory = Inventory.builder()
                .productId(request.getProductId())
                .availableQuantity(request.getAvailableQuantity())
                .reservedQuantity(request.getReservedQuantity())
                .warehouseLocation(request.getWarehouseLocation())
                .status(request.getStatus())
                .build();

        Inventory savedInventory = inventoryRepository.save(inventory);

        return mapToResponse(savedInventory);
    }

    @Override
    public InventoryResponse getInventoryById(Long id) {

        Inventory inventory = inventoryRepository.findById(id)
                .orElseThrow(() ->
                        new InventoryNotFoundException("Inventory not found with id : " + id));

        return mapToResponse(inventory);
    }

    @Override
    public InventoryResponse getInventoryByProductId(Long productId) {

        Inventory inventory = inventoryRepository.findByProductId(productId)
                .orElseThrow(() ->
                        new InventoryNotFoundException("Inventory not found for product id : " + productId));

        return mapToResponse(inventory);
    }

    @Override
    public List<InventoryResponse> getAllInventories() {

        return inventoryRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<InventoryResponse> getInventoryByStatus(String status) {

        return inventoryRepository.findByStatus(status)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<InventoryResponse> getInventoryByWarehouse(String warehouseLocation) {

        return inventoryRepository.findByWarehouseLocation(warehouseLocation)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public InventoryResponse updateInventory(Long id, UpdateInventoryRequest request) {

        Inventory inventory = inventoryRepository.findById(id)
                .orElseThrow(() ->
                        new InventoryNotFoundException("Inventory not found with id : " + id));

        inventory.setAvailableQuantity(request.getAvailableQuantity());
        inventory.setReservedQuantity(request.getReservedQuantity());
        inventory.setWarehouseLocation(request.getWarehouseLocation());
        inventory.setStatus(request.getStatus());

        Inventory updatedInventory = inventoryRepository.save(inventory);

        return mapToResponse(updatedInventory);
    }

    @Override
    public void deleteInventory(Long id) {

        Inventory inventory = inventoryRepository.findById(id)
                .orElseThrow(() ->
                        new InventoryNotFoundException("Inventory not found with id : " + id));

        inventoryRepository.delete(inventory);
    }

    private InventoryResponse mapToResponse(Inventory inventory) {

        return InventoryResponse.builder()
                .inventoryId(inventory.getInventoryId())
                .productId(inventory.getProductId())
                .availableQuantity(inventory.getAvailableQuantity())
                .reservedQuantity(inventory.getReservedQuantity())
                .warehouseLocation(inventory.getWarehouseLocation())
                .status(inventory.getStatus())
                .build();
    }
}