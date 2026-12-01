
import { request } from './client';

const encode = encodeURIComponent;

export const api = {
    // USER
    login: (body) =>
        request('/users/login', { method: 'POST', body }),

    register: (body) =>
        request('/users/register', { method: 'POST', body }),

    getUser: (id) =>
        request(`/users/${id}`),

    getUserByEmail: (email) =>
        request(`/users/email/${encode(email)}`),

    // PRODUCT
    getProducts: () =>
        request('/products'),

    getProduct: (id) =>
        request(`/products/${id}`),

    searchProducts: (keyword) =>
        request(`/products/search?keyword=${encode(keyword)}`),

    createProduct: (body) =>
        request('/products', { method: 'POST', body }),

    updateProduct: (id, body) =>
        request(`/products/${id}`, { method: 'PUT', body }),

    deleteProduct: (id) =>
        request(`/products/${id}`, { method: 'DELETE' }),

    // INVENTORY
    getInventories: () =>
        request('/inventory'),

    getInventoryByProduct: (productId) =>
        request(`/inventory/product/${productId}`),

    createInventory: (body) =>
        request('/inventory', { method: 'POST', body }),

    updateInventory: (id, body) =>
        request(`/inventory/${id}`, { method: 'PUT', body }),

    deleteInventory: (id) =>
        request(`/inventory/${id}`, { method: 'DELETE' }),

    // CART
    getCartByUser: (userId) =>
        request(`/carts/user/${userId}`),

    createCart: (userId) =>
        request('/carts', {
            method: 'POST',
            body: { userId },
        }),

    addCartItem: (cartId, productId, quantity) =>
        request(`/carts/${cartId}/items`, {
            method: 'POST',
            body: { productId, quantity },
        }),

    updateCartItem: (itemId, quantity) =>
        request(`/carts/items/${itemId}`, {
            method: 'PUT',
            body: { quantity },
        }),

    removeCartItem: (itemId) =>
        request(`/carts/items/${itemId}`, { method: 'DELETE' }),

    clearCart: (cartId) =>
        request(`/carts/${cartId}`, { method: 'DELETE' }),

    // ORDER
    placeOrder: (userId) =>
        request('/orders', {
            method: 'POST',
            body: { userId },
        }),

    getOrders: () =>
        request('/orders'),

    getOrder: (id) =>
        request(`/orders/${id}`),

    getOrdersByUser: (userId) =>
        request(`/orders/user/${userId}`),

    updateOrderStatus: (id, orderStatus) =>
        request(`/orders/${id}/status`, {
            method: 'PUT',
            body: { orderStatus },
        }),

    cancelOrder: (id) =>
        request(`/orders/${id}`, { method: 'DELETE' }),

    // PAYMENT
    makePayment: (body) =>
        request('/payments', { method: 'POST', body }),

    createRazorpayOrder: (body) =>
        request('/payments/razorpay/order', {
            method: 'POST',
            body,
        }),

    verifyRazorpayPayment: (body) =>
        request('/payments/razorpay/verify', {
            method: 'POST',
            body,
        }),

    getPayments: () =>
        request('/payments'),

    getPaymentByOrder: (orderId) =>
        request(`/payments/order/${orderId}`),

    // SHIPMENT
    createShipment: (body) =>
        request('/shipments', { method: 'POST', body }),

    getShipments: () =>
        request('/shipments'),

    getShipmentByOrder: (orderId) =>
        request(`/shipments/order/${orderId}`),

    updateShipmentStatus: (id, shipmentStatus) =>
        request(`/shipments/${id}/status`, {
            method: 'PUT',
            body: { shipmentStatus },
        }),
};
