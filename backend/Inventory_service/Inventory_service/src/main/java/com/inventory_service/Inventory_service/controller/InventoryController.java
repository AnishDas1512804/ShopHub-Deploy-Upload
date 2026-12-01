package com.inventory_service.Inventory_service.controller;

import com.inventory_service.Inventory_service.dto.CreateInventoryRequest;
import com.inventory_service.Inventory_service.dto.InventoryResponse;
import com.inventory_service.Inventory_service.dto.UpdateInventoryRequest;
import com.inventory_service.Inventory_service.service.InventoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @PostMapping
    public ResponseEntity<InventoryResponse> addInventory(
            @Valid @RequestBody CreateInventoryRequest request){

        InventoryResponse response = inventoryService.addInventory(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<InventoryResponse>> getAllInventories(){
        return ResponseEntity.ok(inventoryService.getAllInventories());
    }

    @GetMapping("/{id}")
    public ResponseEntity<InventoryResponse> getInventoryById(@PathVariable Long id){

        return ResponseEntity.ok(inventoryService.getInventoryById(id));
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<InventoryResponse> getInventoryByProductId(@PathVariable Long productId){
        return ResponseEntity.ok(inventoryService.getInventoryByProductId(productId));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<InventoryResponse>> getInventoryByStatus(@PathVariable String status){
        return ResponseEntity.ok(inventoryService.getInventoryByStatus(status));
    }

    @GetMapping("/warehouse/{warehouseLocation}")
    public ResponseEntity<List<InventoryResponse>> getInventoryByWarehouseLocation(@PathVariable String warehouseLocation){
        return ResponseEntity.ok(inventoryService.getInventoryByWarehouse(warehouseLocation));
    }

    @PutMapping("/{id}")
    public ResponseEntity<InventoryResponse> updateInventory(@PathVariable Long id, @Valid @RequestBody UpdateInventoryRequest request){
        return ResponseEntity.ok(inventoryService.updateInventory(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteInventory(@PathVariable Long id){
        inventoryService.deleteInventory(id);
        return ResponseEntity.ok("Inventory with ID " + id + " has been deleted.");
    }
}
