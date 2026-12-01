package com.shipment_service.Shipment_service.dto.external;

import com.shipment_service.Shipment_service.enums.ShipmentStatus;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShipmentResponse {

    private Long shipmentId;

    private Long orderId;

    private Long userId;

    private String trackingNumber;

    private String courierName;

    private String shippingAddress;

    private String city;

    private String state;

    private String postalCode;

    private String country;

    private ShipmentStatus shipmentStatus;

    private LocalDate estimatedDelivery;

    private LocalDateTime shippedDate;

    private LocalDateTime deliveredDate;

    private LocalDateTime createdAt;
}
