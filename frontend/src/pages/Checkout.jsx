
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/services';
import { EmptyState, Field, PageHeader } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { money, titleCase } from '../utils/format';

export const PAYMENT_METHODS = [
    'UPI',
    'CARD',
    'NET_BANKING',
    'WALLET',
    'COD'
];

const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        if (window.Razorpay) {
            resolve(true);
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);

        document.body.appendChild(script);
    });
};

export default function Checkout() {
    const { user } = useAuth();
    const { items, total, clear } = useCart();
    const toast = useToast();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        shippingAddress: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'India'
    });

    const [method, setMethod] = useState('UPI');
    const [step, setStep] = useState('');
    const [error, setError] = useState('');

    const set = (key) => (e) =>
        setForm((current) => ({
            ...current,
            [key]: e.target.value
        }));

    const busy = Boolean(step);

    const createShipment = async (orderId, userId) => {
        await api.createShipment({
            orderId,
            userId,
            courierName: 'Standard Delivery',
            ...form
        });
    };

    const finishOrder = async (orderId, userId) => {
        try {
            setStep('Arranging shipment…');

            await createShipment(orderId, userId);

            toast.success(`Order #${orderId} confirmed!`);

            navigate(`/orders/${orderId}`, {
                replace: true
            });
        } catch (err) {
            toast.error(
                `Payment successful, but shipment could not be created: ${err.message}`
            );

            navigate(`/orders/${orderId}`, {
                replace: true
            });
        }
    };

    const handleRazorpayPayment = async (order, userId) => {
        const razorpayOrder = await api.createRazorpayOrder({
            orderId: order.orderId,
            userId,
            paymentMethod: method
        });

        const loaded = await loadRazorpayScript();

        if (!loaded) {
            throw new Error(
                'Unable to load Razorpay Checkout. Please check your internet connection.'
            );
        }

        const options = {
            key: razorpayOrder.razorpayKeyId,
            amount: Math.round(Number(razorpayOrder.amount) * 100),
            currency: razorpayOrder.currency,
            name: 'E-Commerce Store',
            description: `Payment for Order #${order.orderId}`,
            order_id: razorpayOrder.razorpayOrderId,

            handler: async (response) => {
                try {
                    setStep('Verifying payment…');

                    await api.verifyRazorpayPayment({
                        paymentId: razorpayOrder.paymentId,
                        razorpayOrderId: response.razorpay_order_id,
                        razorpayPaymentId: response.razorpay_payment_id,
                        razorpaySignature: response.razorpay_signature
                    });

                    toast.success('Payment verified successfully!');

                    await finishOrder(order.orderId, userId);
                } catch (err) {
                    setStep('');

                    toast.error(
                        `Payment verification failed: ${err.message}`
                    );

                    navigate(`/orders/${order.orderId}`, {
                        replace: true
                    });
                }
            },

            modal: {
                ondismiss: () => {
                    setStep('');

                    toast.error(
                        'Payment was cancelled. Your order is still pending.'
                    );

                    navigate(`/orders/${order.orderId}`, {
                        replace: true
                    });
                }
            },

            theme: {
                color: '#4f46e5'
            }
        };

        const checkout = new window.Razorpay(options);

        checkout.on('payment.failed', (response) => {
            setStep('');

            toast.error(
                response.error?.description || 'Payment failed.'
            );

            navigate(`/orders/${order.orderId}`, {
                replace: true
            });
        });

        checkout.open();
    };

    const submit = async (e) => {
        e.preventDefault();
        setError('');

        if (!user?.userId) {
            setError('Please log in before placing your order.');
            return;
        }

        const userId = user.userId;
        let order;

        try {
            setStep('Placing your order…');

            order = await api.placeOrder(userId);

            await clear();
        } catch (err) {
            setStep('');
            setError(err.message);
            return;
        }

        if (method === 'COD') {
            try {
                setStep('Processing order…');

                await api.makePayment({
                    orderId: order.orderId,
                    userId,
                    amount: order.totalAmount,
                    paymentMethod: method
                });

                await finishOrder(order.orderId, userId);
            } catch (err) {
                setStep('');

                toast.error(
                    `Order placed, but processing failed: ${err.message}`
                );

                navigate(`/orders/${order.orderId}`, {
                    replace: true
                });
            }

            return;
        }

        try {
            setStep('Preparing secure payment…');

            await handleRazorpayPayment(order, userId);
        } catch (err) {
            setStep('');

            toast.error(
                `Order placed, but payment could not be started: ${err.message}`
            );

            navigate(`/orders/${order.orderId}`, {
                replace: true
            });
        }
    };

    if (items.length === 0 && !busy) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-12">
                <EmptyState
                    title="Nothing to check out"
                    text="Add something to your cart first."
                    action={
                        <Link to="/" className="btn-primary">
                            Browse products
                        </Link>
                    }
                />
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
            <PageHeader
                title="Checkout"
                subtitle="Delivery address and payment"
            />

            <form
                onSubmit={submit}
                className="grid gap-6 lg:grid-cols-3"
            >
                <div className="space-y-6 lg:col-span-2">
                    {error && (
                        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <section className="card space-y-4 p-6">
                        <h2 className="text-lg font-semibold text-slate-900">
                            Delivery address
                        </h2>

                        <Field label="Street address">
                            <input
                                className="input"
                                value={form.shippingAddress}
                                onChange={set('shippingAddress')}
                                required
                                disabled={busy}
                                autoComplete="street-address"
                            />
                        </Field>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="City">
                                <input
                                    className="input"
                                    value={form.city}
                                    onChange={set('city')}
                                    required
                                    disabled={busy}
                                />
                            </Field>

                            <Field label="State">
                                <input
                                    className="input"
                                    value={form.state}
                                    onChange={set('state')}
                                    required
                                    disabled={busy}
                                />
                            </Field>

                            <Field label="Postal code">
                                <input
                                    className="input"
                                    value={form.postalCode}
                                    onChange={set('postalCode')}
                                    required
                                    disabled={busy}
                                    autoComplete="postal-code"
                                />
                            </Field>

                            <Field label="Country">
                                <input
                                    className="input"
                                    value={form.country}
                                    onChange={set('country')}
                                    required
                                    disabled={busy}
                                />
                            </Field>
                        </div>
                    </section>

                    <section className="card p-6">
                        <h2 className="mb-4 text-lg font-semibold text-slate-900">
                            Payment method
                        </h2>

                        <div className="grid gap-3 sm:grid-cols-3">
                            {PAYMENT_METHODS.map((paymentMethod) => (
                                <label
                                    key={paymentMethod}
                                    className={`cursor-pointer rounded-lg border px-4 py-3 text-sm font-medium transition ${
                                        method === paymentMethod
                                            ? 'border-brand-600 bg-brand-50 text-brand-700 ring-1 ring-brand-600'
                                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="method"
                                        value={paymentMethod}
                                        checked={method === paymentMethod}
                                        onChange={() => setMethod(paymentMethod)}
                                        disabled={busy}
                                        className="sr-only"
                                    />

                                    {paymentMethod === 'COD'
                                        ? 'Cash on delivery'
                                        : titleCase(paymentMethod)}
                                </label>
                            ))}
                        </div>
                    </section>
                </div>

                <aside className="card h-fit space-y-4 p-6">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Summary
                    </h2>

                    <ul className="space-y-2 text-sm text-slate-600">
                        {items.map((item) => (
                            <li
                                key={item.cartItemId}
                                className="flex justify-between gap-2"
                            >
                                <span>
                                    Item #{item.productId} × {item.quantity}
                                </span>

                                <span>{money(item.subtotal)}</span>
                            </li>
                        ))}
                    </ul>

                    <div className="flex justify-between border-t border-slate-100 pt-4 text-lg font-bold text-slate-900">
                        <span>Total</span>
                        <span>{money(total)}</span>
                    </div>

                    <button
                        type="submit"
                        className="btn-primary w-full py-2.5"
                        disabled={busy}
                    >
                        {busy ? step : `Pay ${money(total)}`}
                    </button>

                    <p className="text-center text-xs text-slate-500">
                        Online payments are securely processed by Razorpay.
                    </p>
                </aside>
            </form>
        </div>
    );
}
