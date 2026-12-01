package com.payment_service.Payment_service.exception;

public class PaymentNotFoundException extends RuntimeException {
    public PaymentNotFoundException(String message) {

        super(message);
    }
}
