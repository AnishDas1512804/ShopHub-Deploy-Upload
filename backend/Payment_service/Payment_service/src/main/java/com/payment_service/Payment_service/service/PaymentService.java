package com.payment_service.Payment_service.service;

import com.payment_service.Payment_service.dto.*;

import java.util.List;

public interface PaymentService {

    PaymentResponse makePayment(CreatePaymentRequest request);

    PaymentResponse getPaymentById(Long paymentId);

    PaymentResponse getPaymentByOrderId(Long orderId);

    List<PaymentResponse> getPaymentsByUserId(Long userId);

    List<PaymentResponse> getAllPayments();

    PaymentResponse updatePaymentStatus(Long paymentId, UpdatePaymentStatusRequest request);

    void deletePayment(Long paymentId);

    //Razorpay methods

    RazorpayOrderResponse createRazorpayOrder(
            CreateRazorpayOrderRequest request
    );

    VerifyRazorpayPaymentResponse verifyRazorpayPayment(
            VerifyRazorpayPaymentRequest request
    );
}
