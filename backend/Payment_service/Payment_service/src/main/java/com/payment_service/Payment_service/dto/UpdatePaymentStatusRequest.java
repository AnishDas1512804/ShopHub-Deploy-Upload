package com.payment_service.Payment_service.dto;

import com.payment_service.Payment_service.dto.external.PaymentStatus;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdatePaymentStatusRequest {

    @NotNull(message = "Payment Status is required")
    private PaymentStatus paymentStatus;
}
