
package com.order_service.Order_service.serviceImpl;

import com.order_service.Order_service.dto.*;
import com.order_service.Order_service.dto.external.*;
import com.order_service.Order_service.entity.*;
import com.order_service.Order_service.exception.OrderNotFoundException;
import com.order_service.Order_service.repository.OrderItemRepository;
import com.order_service.Order_service.repository.OrderRepository;
import com.order_service.Order_service.service.ExternalServiceClient;
import com.order_service.Order_service.service.OrderService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ExternalServiceClient externalServiceClient;

    // ================= PLACE ORDER =================

    @Override
    @Transactional
    public OrderResponse placeOrder(CreateOrderRequest request) {

        // Validate user
        UserResponse user =
                externalServiceClient.getUser(request.getUserId());

        if (user == null) {
            throw new RuntimeException("User not found");
        }

        // Fetch cart
        CartResponse cart =
                externalServiceClient.getCart(request.getUserId());

        if (cart == null ||
                cart.getCartItems() == null ||
                cart.getCartItems().isEmpty()) {

            throw new RuntimeException("Cart is empty");
        }

        // Create order
        Order order = Order.builder()
                .userId(request.getUserId())
                .totalAmount(BigDecimal.ZERO)
                .orderStatus(OrderStatus.PENDING)
                .paymentStatus(PaymentStatus.PENDING)
                .build();

        Order savedOrder = orderRepository.save(order);

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (CartItemResponse cartItem : cart.getCartItems()) {

            // Validate quantity
            if (cartItem.getQuantity() == null ||
                    cartItem.getQuantity() <= 0) {

                throw new RuntimeException("Invalid product quantity");
            }

            // Fetch product
            ProductResponse product =
                    externalServiceClient.getProduct(
                            cartItem.getProductId());

            if (product == null) {
                throw new RuntimeException(
                        "Product not found: " + cartItem.getProductId());
            }

            if (product.getPrice() == null ||
                    product.getPrice().compareTo(BigDecimal.ZERO) <= 0) {

                throw new RuntimeException(
                        "Invalid product price: " + product.getProductId());
            }

            // Fetch inventory
            InventoryResponse inventory =
                    externalServiceClient.getInventory(
                            cartItem.getProductId());

            if (inventory == null ||
                    inventory.getAvailableQuantity() == null ||
                    inventory.getReservedQuantity() == null) {

                throw new RuntimeException(
                        "Inventory not found for product: "
                                + cartItem.getProductId());
            }

            Integer available = inventory.getAvailableQuantity();
            Integer reserved = inventory.getReservedQuantity();
            Integer quantity = cartItem.getQuantity();

            // Check stock
            if (available < quantity) {
                throw new RuntimeException(
                        "Not enough stock for product: "
                                + product.getProductName());
            }

            // Calculate subtotal
            BigDecimal subtotal = product.getPrice().multiply(
                    BigDecimal.valueOf(quantity)
            );

            // Reserve inventory
            UpdateInventoryRequest updateRequest =
                    UpdateInventoryRequest.builder()
                            .availableQuantity(available - quantity)
                            .reservedQuantity(reserved + quantity)
                            .status(inventory.getStatus())
                            .warehouseLocation(
                                    inventory.getWarehouseLocation())
                            .build();

            externalServiceClient.updateInventory(
                    inventory.getInventoryId(),
                    updateRequest
            );

            // Save order item
            OrderItem orderItem = OrderItem.builder()
                    .order(savedOrder)
                    .productId(product.getProductId())
                    .quantity(quantity)
                    .price(product.getPrice())
                    .subtotal(subtotal)
                    .build();

            orderItemRepository.save(orderItem);

            totalAmount = totalAmount.add(subtotal);
        }

        // Update total amount
        savedOrder.setTotalAmount(totalAmount);

        Order updatedOrder = orderRepository.save(savedOrder);

        return mapToResponse(updatedOrder);
    }

    // ================= GET ORDER BY ID =================

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long orderId) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new OrderNotFoundException("Order not found"));

        return mapToResponse(order);
    }

    // ================= GET USER ORDERS =================

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getOrdersByUserId(Long userId) {

        return orderRepository.findByUserId(userId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // ================= GET ALL ORDERS =================

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders() {

        return orderRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // ================= UPDATE ORDER STATUS =================

    @Override
    @Transactional
    public OrderResponse updateOrderStatus(
            Long orderId,
            UpdateOrderStatusRequest request) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new OrderNotFoundException("Order not found"));

        if (order.getOrderStatus() == OrderStatus.CANCELLED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cancelled order cannot be updated");
        }

        if (request.getOrderStatus() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Order status cannot be null");
        }

        if (request.getOrderStatus() == OrderStatus.PROCESSING &&
                order.getPaymentStatus() != PaymentStatus.SUCCESS) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Payment must be successful before processing order");
        }

        order.setOrderStatus(request.getOrderStatus());

        Order updatedOrder = orderRepository.save(order);

        return mapToResponse(updatedOrder);
    }

    // ================= CANCEL ORDER =================

    @Override
    @Transactional
    public void cancelOrder(Long orderId) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new OrderNotFoundException("Order not found"));

        if (order.getOrderStatus() == OrderStatus.CANCELLED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Order is already cancelled");
        }

        if (order.getPaymentStatus() == PaymentStatus.SUCCESS) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Successful payment requires refund processing before cancellation");
        }

        List<OrderItem> items =
                orderItemRepository.findByOrderOrderId(orderId);

        // Restore reserved stock
        for (OrderItem item : items) {

            InventoryResponse inventory =
                    externalServiceClient.getInventory(item.getProductId());

            if (inventory == null ||
                    inventory.getAvailableQuantity() == null ||
                    inventory.getReservedQuantity() == null) {

                throw new RuntimeException(
                        "Inventory not found for product: "
                                + item.getProductId());
            }

            Integer available = inventory.getAvailableQuantity();
            Integer reserved = inventory.getReservedQuantity();

            if (reserved < item.getQuantity()) {
                throw new RuntimeException(
                        "Invalid reserved inventory for product: "
                                + item.getProductId());
            }

            UpdateInventoryRequest updateRequest =
                    UpdateInventoryRequest.builder()
                            .availableQuantity(
                                    available + item.getQuantity())
                            .reservedQuantity(
                                    reserved - item.getQuantity())
                            .status(inventory.getStatus())
                            .warehouseLocation(
                                    inventory.getWarehouseLocation())
                            .build();

            externalServiceClient.updateInventory(
                    inventory.getInventoryId(),
                    updateRequest
            );
        }

        order.setOrderStatus(OrderStatus.CANCELLED);

        orderRepository.save(order);
    }

    // ================= UPDATE PAYMENT STATUS =================

    @Override
    @Transactional
    public OrderResponse updatePaymentStatus(
            Long orderId,
            UpdatePaymentStatusRequest request) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new OrderNotFoundException("Order not found"));

        if (order.getOrderStatus() == OrderStatus.CANCELLED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot update payment for cancelled orders");
        }

        PaymentStatus newStatus = request.getPaymentStatus();

        if (newStatus == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Payment status cannot be null");
        }

        if (order.getPaymentStatus() == PaymentStatus.SUCCESS &&
                newStatus != PaymentStatus.SUCCESS) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Successful payment status cannot be changed");
        }

        order.setPaymentStatus(newStatus);

        if (newStatus == PaymentStatus.SUCCESS) {
            order.setOrderStatus(OrderStatus.PROCESSING);
        }

        Order updatedOrder = orderRepository.save(order);

        return mapToResponse(updatedOrder);
    }

    // ================= MAP ORDER RESPONSE =================

    private OrderResponse mapToResponse(Order order) {

        List<OrderItemResponse> items =
                orderItemRepository.findByOrderOrderId(order.getOrderId())
                        .stream()
                        .map(item -> OrderItemResponse.builder()
                                .orderItemId(item.getOrderItemId())
                                .productId(item.getProductId())
                                .quantity(item.getQuantity())
                                .price(item.getPrice())
                                .subtotal(item.getSubtotal())
                                .build())
                        .toList();

        return OrderResponse.builder()
                .orderId(order.getOrderId())
                .userId(order.getUserId())
                .totalAmount(order.getTotalAmount())
                .orderStatus(order.getOrderStatus())
                .paymentStatus(order.getPaymentStatus())
                .orderDate(order.getOrderDate())
                .items(items)
                .build();
    }
}
