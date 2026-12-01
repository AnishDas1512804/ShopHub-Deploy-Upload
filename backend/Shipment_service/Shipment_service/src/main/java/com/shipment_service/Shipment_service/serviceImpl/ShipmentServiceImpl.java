package com.shipment_service.Shipment_service.serviceImpl;

import com.shipment_service.Shipment_service.client.OrderClient;
import com.shipment_service.Shipment_service.dto.CreateShipmentRequest;
import com.shipment_service.Shipment_service.dto.UpdateShipmentStatusRequest;
import com.shipment_service.Shipment_service.dto.external.OrderResponse;
import com.shipment_service.Shipment_service.dto.external.ShipmentResponse;
import com.shipment_service.Shipment_service.entity.Shipment;
import com.shipment_service.Shipment_service.enums.ShipmentStatus;
import com.shipment_service.Shipment_service.exception.ShipmentNotFoundException;
import com.shipment_service.Shipment_service.repository.ShipmentRepository;
import com.shipment_service.Shipment_service.service.ShipmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ShipmentServiceImpl implements ShipmentService {

    private final ShipmentRepository shipmentRepository;

    private final OrderClient orderClient;

    @Override
    public ShipmentResponse createShipment(CreateShipmentRequest request) {

        // Verify order exists
        OrderResponse order = orderClient.getOrderById(request.getOrderId());

        if (order == null) {
            throw new RuntimeException("Order not found.");
        }

        if (shipmentRepository.existsByOrderId(request.getOrderId())) {
            throw new RuntimeException("Shipment already exists for this order.");
        }

        Shipment shipment = Shipment.builder()
                .orderId(request.getOrderId())
                .userId(request.getUserId())
                .trackingNumber(generateTrackingNumber())
                .courierName(request.getCourierName())
                .shippingAddress(request.getShippingAddress())
                .city(request.getCity())
                .state(request.getState())
                .postalCode(request.getPostalCode())
                .country(request.getCountry())
                .shipmentStatus(ShipmentStatus.PENDING)
                .estimatedDelivery(LocalDate.now().plusDays(7))
                .build();

        Shipment savedShipment = shipmentRepository.save(shipment);

        return mapToResponse(savedShipment);
    }

    @Override
    public ShipmentResponse getShipmentById(Long shipmentId) {

        Shipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() ->
                        new ShipmentNotFoundException(
                                "Shipment not found with id: " + shipmentId));

        return mapToResponse(shipment);
    }

    @Override
    public ShipmentResponse getShipmentByOrderId(Long orderId) {

        Shipment shipment = shipmentRepository.findByOrderId(orderId)
                .orElseThrow(() ->
                        new ShipmentNotFoundException(
                                "Shipment not found for order id: " + orderId));

        return mapToResponse(shipment);
    }

    @Override
    public List<ShipmentResponse> getShipmentsByUserId(Long userId) {

        return shipmentRepository.findByUserId(userId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<ShipmentResponse> getAllShipments() {

        return shipmentRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public ShipmentResponse updateShipmentStatus(
            Long shipmentId,
            UpdateShipmentStatusRequest request) {

        Shipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() ->
                        new ShipmentNotFoundException(
                                "Shipment not found with id: " + shipmentId));

        shipment.setShipmentStatus(request.getShipmentStatus());

        if (request.getShipmentStatus() == ShipmentStatus.SHIPPED) {
            shipment.setShippedDate(LocalDateTime.now());
        }

        if (request.getShipmentStatus() == ShipmentStatus.DELIVERED) {
            shipment.setDeliveredDate(LocalDateTime.now());
        }

        Shipment updatedShipment = shipmentRepository.save(shipment);

        return mapToResponse(updatedShipment);
    }

    @Override
    public void deleteShipment(Long shipmentId) {

        Shipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() ->
                        new ShipmentNotFoundException(
                                "Shipment not found with id: " + shipmentId));

        shipmentRepository.delete(shipment);
    }

    private ShipmentResponse mapToResponse(Shipment shipment) {

        return ShipmentResponse.builder()
                .shipmentId(shipment.getShipmentId())
                .orderId(shipment.getOrderId())
                .userId(shipment.getUserId())
                .trackingNumber(shipment.getTrackingNumber())
                .courierName(shipment.getCourierName())
                .shippingAddress(shipment.getShippingAddress())
                .city(shipment.getCity())
                .state(shipment.getState())
                .postalCode(shipment.getPostalCode())
                .country(shipment.getCountry())
                .shipmentStatus(shipment.getShipmentStatus())
                .estimatedDelivery(shipment.getEstimatedDelivery())
                .shippedDate(shipment.getShippedDate())
                .deliveredDate(shipment.getDeliveredDate())
                .createdAt(shipment.getCreatedAt())
                .build();
    }

    private String generateTrackingNumber() {

        return "TRK-" +
                UUID.randomUUID()
                        .toString()
                        .replace("-", "")
                        .substring(0, 12)
                        .toUpperCase();
    }
}

