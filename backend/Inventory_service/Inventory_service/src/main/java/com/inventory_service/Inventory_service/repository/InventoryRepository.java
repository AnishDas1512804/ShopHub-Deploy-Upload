package com.inventory_service.Inventory_service.repository;

import com.inventory_service.Inventory_service.entity.Inventory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InventoryRepository extends JpaRepository<Inventory, Long> {

    Optional<Inventory> findByProductId(Long productId);

    List<Inventory> findByStatus(String status);

    List<Inventory> findByWarehouseLocation(String warehouseLocation);
}