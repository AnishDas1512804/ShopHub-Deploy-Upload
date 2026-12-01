package com.order_service.Order_service.service;

import com.order_service.Order_service.dto.CreateOrderRequest;
import com.order_service.Order_service.dto.OrderResponse;
import com.order_service.Order_service.dto.UpdateOrderStatusRequest;
import com.order_service.Order_service.dto.external.UpdatePaymentStatusRequest;

import java.util.List;

public interface OrderService {

    OrderResponse placeOrder(CreateOrderRequest request);

    OrderResponse getOrderById(Long orderId);

    List<OrderResponse> getOrdersByUserId(Long userId);

    List<OrderResponse> getAllOrders();

    OrderResponse updateOrderStatus(Long orderId, UpdateOrderStatusRequest request);

    void cancelOrder(Long orderId);

    OrderResponse updatePaymentStatus(
            Long orderId,
            UpdatePaymentStatusRequest request
    );
}
