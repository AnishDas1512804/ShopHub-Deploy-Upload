package com.shipment_service.Shipment_service.service;

import com.shipment_service.Shipment_service.dto.CreateShipmentRequest;
import com.shipment_service.Shipment_service.dto.UpdateShipmentStatusRequest;
import com.shipment_service.Shipment_service.dto.external.ShipmentResponse;
import com.shipment_service.Shipment_service.enums.ShipmentStatus;

import java.util.List;

public interface ShipmentService {

    ShipmentResponse createShipment(CreateShipmentRequest request);

    ShipmentResponse getShipmentById(Long shipmentId);

    ShipmentResponse getShipmentByOrderId(Long orderId);

    List<ShipmentResponse> getShipmentsByUserId(Long userId);

    List<ShipmentResponse> getAllShipments();

    ShipmentResponse updateShipmentStatus(Long shipmentId, UpdateShipmentStatusRequest request);

    void deleteShipment(Long shipmentId);
}
