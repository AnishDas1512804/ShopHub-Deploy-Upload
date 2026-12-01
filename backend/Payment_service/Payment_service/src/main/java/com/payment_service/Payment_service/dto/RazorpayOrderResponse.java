package com.payment_service.Payment_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RazorpayOrderResponse {

    private Long paymentId;

    private Long orderId;

    private String razorpayOrderId;

     private String razorpayKeyId;

     private BigDecimal amount;

     private String currency;

     private String transactionId;

     private String paymentStatus;
}
