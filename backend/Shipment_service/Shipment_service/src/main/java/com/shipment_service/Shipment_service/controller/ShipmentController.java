package com.shipment_service.Shipment_service.controller;

import com.shipment_service.Shipment_service.dto.CreateShipmentRequest;
import com.shipment_service.Shipment_service.dto.UpdateShipmentStatusRequest;
import com.shipment_service.Shipment_service.dto.external.ShipmentResponse;
import com.shipment_service.Shipment_service.service.ShipmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/shipments")
@RequiredArgsConstructor
public class ShipmentController {

    private final ShipmentService shipmentService;

    @PostMapping
    public ResponseEntity<ShipmentResponse> createShipment(
            @Valid @RequestBody CreateShipmentRequest request){

        return new ResponseEntity<>(
                shipmentService.createShipment(request),
                HttpStatus.CREATED
        );
    }

    @GetMapping("/{shipmentId}")
    public ResponseEntity<ShipmentResponse> getShipmentById(
            @PathVariable Long shipmentId) {

        return ResponseEntity.ok(
                shipmentService.getShipmentById(shipmentId)
        );
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<ShipmentResponse> getShipmentByOrderId(
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                shipmentService.getShipmentByOrderId(orderId)
        );
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ShipmentResponse>> getShipmentsByUserId(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                shipmentService.getShipmentsByUserId(userId)
        );
    }

    @GetMapping
    public ResponseEntity<List<ShipmentResponse>> getAllShipments() {

        return ResponseEntity.ok(
                shipmentService.getAllShipments()
        );
    }

    @PutMapping("/{shipmentId}/status")
    public ResponseEntity<ShipmentResponse> updateShipmentStatus(
            @PathVariable Long shipmentId,
            @Valid @RequestBody UpdateShipmentStatusRequest request) {

        return ResponseEntity.ok(
                shipmentService.updateShipmentStatus(shipmentId, request)
        );
    }

    @DeleteMapping("/{shipmentId}")
    public ResponseEntity<String> deleteShipment(
            @PathVariable Long shipmentId) {

        shipmentService.deleteShipment(shipmentId);

        return ResponseEntity.ok("Shipment deleted successfully.");
    }
}


