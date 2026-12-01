package com.payment_service.Payment_service.dto;

import com.payment_service.Payment_service.dto.external.PaymentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VerifyRazorpayPaymentResponse {

    private Long paymentId;

    private Long orderId;

    private String razorpayOrderId;

    private String razorpayPaymentId;

    private String transactionId;

    private BigDecimal amount;

    private PaymentStatus paymentStatus;

    private String message;
}
