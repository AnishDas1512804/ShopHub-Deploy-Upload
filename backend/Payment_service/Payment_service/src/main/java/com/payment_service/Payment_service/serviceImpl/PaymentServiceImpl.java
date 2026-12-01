
package com.payment_service.Payment_service.serviceImpl;

import com.payment_service.Payment_service.dto.*;
import com.payment_service.Payment_service.dto.client.OrderClient;
import com.payment_service.Payment_service.dto.client.UserClient;
import com.payment_service.Payment_service.dto.external.OrderResponse;
import com.payment_service.Payment_service.dto.external.UserResponse;
import com.payment_service.Payment_service.dto.external.PaymentStatus;
import com.payment_service.Payment_service.entity.Payment;
import com.payment_service.Payment_service.entity.PaymentMethod;
import com.payment_service.Payment_service.exception.PaymentNotFoundException;
import com.payment_service.Payment_service.repository.PaymentRepository;
import com.payment_service.Payment_service.service.PaymentService;

import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import org.json.JSONObject;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final UserClient userClient;
    private final OrderClient orderClient;
    private final RazorpayClient razorpayClient;

    @CircuitBreaker(name = "userService", fallbackMethod = "userFallback")
    public UserResponse getUser(Long userId) {
        return userClient.getUserById(userId);
    }

    @CircuitBreaker(name = "orderService", fallbackMethod = "orderFallback")
    public OrderResponse getOrder(Long orderId) {
        return orderClient.getOrderById(orderId);
    }

    // --------------------------------------------------
    // EXISTING PAYMENT METHOD
    // --------------------------------------------------

    @Override
    public PaymentResponse makePayment(CreatePaymentRequest request) {

        OrderResponse order = getOrder(request.getOrderId());

        validateOrder(order, request.getUserId());

        if (paymentRepository.findByOrderId(request.getOrderId()).isPresent()) {
            throw new RuntimeException("Payment already exists for this order.");
        }

        Payment payment = Payment.builder()
                .orderId(order.getOrderId())
                .userId(order.getUserId())
                .amount(order.getTotalAmount())
                .paymentMethod(request.getPaymentMethod())
                .paymentStatus(PaymentStatus.PENDING)
                .transactionId(generateTransactionId())
                .build();

        return mapToResponse(paymentRepository.save(payment));
    }

    // --------------------------------------------------
    // CREATE RAZORPAY ORDER
    // --------------------------------------------------

    @Override
    @Transactional
    public RazorpayOrderResponse createRazorpayOrder(
            CreateRazorpayOrderRequest request) {

        OrderResponse order = getOrder(request.getOrderId());

        validateOrder(order, request.getUserId());

        if (request.getPaymentMethod() == PaymentMethod.COD) {
            throw new IllegalArgumentException(
                    "Cash on Delivery cannot use Razorpay."
            );
        }

        BigDecimal amount = order.getTotalAmount();

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Invalid order amount.");
        }

        Payment payment = paymentRepository
                .findByOrderId(request.getOrderId())
                .orElse(null);

        if (payment != null &&
                payment.getPaymentStatus() == PaymentStatus.SUCCESS) {
            throw new IllegalStateException(
                    "This order has already been paid."
            );
        }

        try {
            long amountInPaise = amount
                    .movePointRight(2)
                    .longValueExact();

            JSONObject razorpayRequest = new JSONObject();

            razorpayRequest.put("amount", amountInPaise);
            razorpayRequest.put("currency", "INR");
            razorpayRequest.put(
                    "receipt",
                    payment != null
                            ? payment.getTransactionId()
                            : generateTransactionId()
            );

            com.razorpay.Order razorpayOrder =
                    razorpayClient.orders.create(razorpayRequest);

            String razorpayOrderId = razorpayOrder.get("id");

            if (payment == null) {
                payment = Payment.builder()
                        .orderId(order.getOrderId())
                        .userId(order.getUserId())
                        .transactionId(generateTransactionId())
                        .build();
            }

            payment.setAmount(amount);
            payment.setPaymentMethod(request.getPaymentMethod());
            payment.setPaymentStatus(PaymentStatus.PENDING);
            payment.setRazorpayOrderId(razorpayOrderId);
            payment.setRazorpayPaymentId(null);

            Payment savedPayment = paymentRepository.save(payment);

            return RazorpayOrderResponse.builder()
                    .paymentId(savedPayment.getPaymentId())
                    .orderId(savedPayment.getOrderId())
                    .razorpayOrderId(razorpayOrderId)
                    .razorpayKeyId(getRazorpayKeyId())
                    .amount(amount)
                    .currency("INR")
                    .transactionId(savedPayment.getTransactionId())
                    .paymentStatus(savedPayment.getPaymentStatus().name())
                    .build();

        } catch (RazorpayException ex) {
            throw new RuntimeException(
                    "Unable to create Razorpay order: " + ex.getMessage(),
                    ex
            );
        } catch (ArithmeticException ex) {
            throw new IllegalArgumentException(
                    "Order amount has an invalid precision or is too large.",
                    ex
            );
        }
    }

    // --------------------------------------------------
    // VERIFY RAZORPAY PAYMENT
    // --------------------------------------------------

    @Override
    @Transactional
    public VerifyRazorpayPaymentResponse verifyRazorpayPayment(
            VerifyRazorpayPaymentRequest request) {

        Payment payment = paymentRepository.findById(request.getPaymentId())
                .orElseThrow(() ->
                        new PaymentNotFoundException("Payment not found"));

        if (payment.getPaymentStatus() == PaymentStatus.SUCCESS) {
            if (request.getRazorpayPaymentId()
                    .equals(payment.getRazorpayPaymentId())) {
                return buildVerificationResponse(
                        payment,
                        "Payment was already verified successfully."
                );
            }

            throw new IllegalStateException(
                    "This payment has already been completed."
            );
        }

        if (payment.getRazorpayOrderId() == null ||
                !payment.getRazorpayOrderId()
                        .equals(request.getRazorpayOrderId())) {
            throw new IllegalArgumentException(
                    "Razorpay order ID does not match."
            );
        }

        try {
            JSONObject attributes = new JSONObject();

            attributes.put("razorpay_order_id",
                    request.getRazorpayOrderId());

            attributes.put("razorpay_payment_id",
                    request.getRazorpayPaymentId());

            attributes.put("razorpay_signature",
                    request.getRazorpaySignature());

            boolean signatureValid = Utils.verifyPaymentSignature(
                    attributes,
                    System.getenv("RAZORPAY_KEY_SECRET")
            );

            if (!signatureValid) {
                throw new IllegalArgumentException(
                        "Invalid Razorpay payment signature."
                );
            }

            // Fetch payment directly from Razorpay
            com.razorpay.Payment razorpayPayment =
                    razorpayClient.payments.fetch(
                            request.getRazorpayPaymentId()
                    );

            String razorpayStatus =
                    String.valueOf(razorpayPayment.get("status"));

            String verifiedOrderId =
                    String.valueOf(razorpayPayment.get("order_id"));

            long actualAmount = Long.parseLong(
                    String.valueOf(razorpayPayment.get("amount"))
            );

            long expectedAmount = payment.getAmount()
                    .movePointRight(2)
                    .longValueExact();

            if (!verifiedOrderId.equals(payment.getRazorpayOrderId())) {
                throw new IllegalArgumentException(
                        "Payment does not belong to this Razorpay order."
                );
            }

            if (actualAmount != expectedAmount) {
                throw new IllegalArgumentException(
                        "Payment amount does not match the order amount."
                );
            }

            if (!"captured".equalsIgnoreCase(razorpayStatus)) {
                throw new IllegalStateException(
                        "Payment is not captured yet. Current status: "
                                + razorpayStatus
                );
            }

            payment.setRazorpayPaymentId(
                    request.getRazorpayPaymentId()
            );

            payment.setPaymentStatus(PaymentStatus.SUCCESS);
            payment.setPaymentDate(LocalDateTime.now());

            Payment savedPayment = paymentRepository.save(payment);

            UpdatePaymentStatusRequest updateRequest =
                    new UpdatePaymentStatusRequest();

            updateRequest.setPaymentStatus(PaymentStatus.SUCCESS);

            orderClient.updatePaymentStatus(
                    savedPayment.getOrderId(),
                    updateRequest
            );

            return buildVerificationResponse(
                    savedPayment,
                    "Payment verified and captured successfully."
            );

        } catch (RazorpayException ex) {
            throw new RuntimeException(
                    "Razorpay payment verification failed.",
                    ex
            );
        }
    }

    // --------------------------------------------------
    // GET PAYMENT METHODS
    // --------------------------------------------------

    @Override
    public PaymentResponse getPaymentById(Long paymentId) {

        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() ->
                        new PaymentNotFoundException("Payment not found"));

        return mapToResponse(payment);
    }

    @Override
    public PaymentResponse getPaymentByOrderId(Long orderId) {

        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() ->
                        new PaymentNotFoundException("Payment not found"));

        return mapToResponse(payment);
    }

    @Override
    public List<PaymentResponse> getPaymentsByUserId(Long userId) {

        return paymentRepository.findByUserId(userId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<PaymentResponse> getAllPayments() {

        return paymentRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // --------------------------------------------------
    // UPDATE PAYMENT STATUS
    // --------------------------------------------------

    @Override
    public PaymentResponse updatePaymentStatus(
            Long paymentId,
            UpdatePaymentStatusRequest request) {

        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() ->
                        new PaymentNotFoundException("Payment not found"));

        if (request.getPaymentStatus() == PaymentStatus.SUCCESS) {
            throw new IllegalArgumentException(
                    "SUCCESS can only be set after verified payment."
            );
        }

        payment.setPaymentStatus(request.getPaymentStatus());

        Payment updatedPayment = paymentRepository.save(payment);

        UpdatePaymentStatusRequest updateRequest =
                new UpdatePaymentStatusRequest();

        updateRequest.setPaymentStatus(request.getPaymentStatus());

        orderClient.updatePaymentStatus(
                updatedPayment.getOrderId(),
                updateRequest
        );

        return mapToResponse(updatedPayment);
    }

    // --------------------------------------------------
    // DELETE PAYMENT
    // --------------------------------------------------

    @Override
    public void deletePayment(Long paymentId) {

        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() ->
                        new PaymentNotFoundException("Payment not found"));

        paymentRepository.delete(payment);
    }

    // --------------------------------------------------
    // VALIDATION
    // --------------------------------------------------

    private void validateOrder(OrderResponse order, Long userId) {

        if (order == null) {
            throw new IllegalArgumentException("Order not found.");
        }

        if (!order.getUserId().equals(userId)) {
            throw new IllegalArgumentException(
                    "This order does not belong to the specified user."
            );
        }

        if (order.getOrderStatus() == null) {
            throw new IllegalArgumentException(
                    "Order status is missing."
            );
        }

        String status = order.getOrderStatus().name();

        if (!status.equals("PENDING") &&
                !status.equals("PROCESSING")) {

            throw new IllegalStateException(
                    "Payment is not allowed for an order with status: " + status
            );
        }
    }

    // --------------------------------------------------
    // RESPONSE MAPPING
    // --------------------------------------------------

    private PaymentResponse mapToResponse(Payment payment) {

        return PaymentResponse.builder()
                .paymentId(payment.getPaymentId())
                .orderId(payment.getOrderId())
                .userId(payment.getUserId())
                .amount(payment.getAmount())
                .paymentMethod(payment.getPaymentMethod())
                .paymentStatus(payment.getPaymentStatus())
                .transactionId(payment.getTransactionId())
                .paymentDate(payment.getPaymentDate())
                .build();
    }

    private VerifyRazorpayPaymentResponse buildVerificationResponse(
            Payment payment,
            String message) {

        return VerifyRazorpayPaymentResponse.builder()
                .paymentId(payment.getPaymentId())
                .orderId(payment.getOrderId())
                .razorpayOrderId(payment.getRazorpayOrderId())
                .razorpayPaymentId(payment.getRazorpayPaymentId())
                .transactionId(payment.getTransactionId())
                .amount(payment.getAmount())
                .paymentStatus(payment.getPaymentStatus())
                .message(message)
                .build();
    }

    // --------------------------------------------------
    // HELPERS
    // --------------------------------------------------

    private String generateTransactionId() {
        return "TXN-" +
                UUID.randomUUID()
                        .toString()
                        .replace("-", "")
                        .substring(0, 12)
                        .toUpperCase();
    }

    private String getRazorpayKeyId() {
        return System.getenv("RAZORPAY_KEY_ID");
    }

    public UserResponse userFallback(Long userId, Throwable ex) {
        throw new RuntimeException(
                "User Service is currently unavailable."
        );
    }

    public OrderResponse orderFallback(Long orderId, Throwable ex) {
        throw new RuntimeException(
                "Order Service is currently unavailable."
        );
    }
}
