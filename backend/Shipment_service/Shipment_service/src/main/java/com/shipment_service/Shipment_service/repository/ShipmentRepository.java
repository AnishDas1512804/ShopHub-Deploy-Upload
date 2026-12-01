package com.shipment_service.Shipment_service.repository;

import com.shipment_service.Shipment_service.entity.Shipment;
import com.shipment_service.Shipment_service.enums.ShipmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ShipmentRepository extends JpaRepository<Shipment, Long> {

    Optional<Shipment> findByOrderId(Long orderId);

    List<Shipment> findByUserId(Long userId);

    List<Shipment> findByShipmentStatus(ShipmentStatus shipmentStatus);

    boolean existsByOrderId(Long orderId);
}
