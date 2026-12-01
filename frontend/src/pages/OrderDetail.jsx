
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/services';
import { ErrorBox, PageLoader, StatusBadge } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useAsync } from '../utils/hooks';
import { formatDate, formatDay, money, titleCase } from '../utils/format';
import { PAYMENT_METHODS } from './Checkout';

const STAGES = [
    'PENDING',
    'PROCESSING',
    'PACKED',
    'SHIPPED',
    'OUT_FOR_DELIVERY',
    'DELIVERED'
];

function ShipmentTimeline({ status }) {
    if (status === 'CANCELLED' || status === 'RETURNED') {
        return <StatusBadge status={status} />;
    }

    const current = Math.max(0, STAGES.indexOf(status));

    return (
        <ol className="flex items-start">
            {STAGES.map((stage, index) => (
                <li
                    key={stage}
                    className="flex flex-1 flex-col items-center text-center"
                >
                    <div className="flex w-full items-center">
            <span
                className={`h-0.5 flex-1 ${
                    index === 0
                        ? 'invisible'
                        : index <= current
                            ? 'bg-brand-600'
                            : 'bg-slate-200'
                }`}
            />

                        <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                index <= current
                                    ? 'bg-brand-600 text-white'
                                    : 'bg-slate-200 text-slate-500'
                            }`}
                        >
              {index <= current ? '✓' : index + 1}
            </span>

                        <span
                            className={`h-0.5 flex-1 ${
                                index === STAGES.length - 1
                                    ? 'invisible'
                                    : index < current
                                        ? 'bg-brand-600'
                                        : 'bg-slate-200'
                            }`}
                        />
                    </div>

                    <span
                        className={`mt-2 px-1 text-[11px] leading-tight ${
                            index <= current
                                ? 'font-medium text-slate-800'
                                : 'text-slate-400'
                        }`}
                    >
            {titleCase(stage)}
          </span>
                </li>
            ))}
        </ol>
    );
}

export default function OrderDetail() {
    const { id } = useParams();
    const { user, isAdmin } = useAuth();
    const toast = useToast();

    const [busy, setBusy] = useState(false);
    const [method, setMethod] = useState('UPI');

    const { data, loading, error, reload } = useAsync(async () => {
        const order = await api.getOrder(id);

        if (order.userId !== user.userId && !isAdmin) {
            throw new Error('Order not found.');
        }

        const [payment, shipment, products] = await Promise.all([
            api.getPaymentByOrder(id).catch(() => null),
            api.getShipmentByOrder(id).catch(() => null),
            api.getProducts().catch(() => [])
        ]);

        return { order, payment, shipment, products };
    }, [id]);

    const productMap = useMemo(
        () =>
            new Map(
                (data?.products ?? []).map((product) => [
                    product.productId,
                    product
                ])
            ),
        [data]
    );

    if (loading) {
        return <PageLoader />;
    }

    if (error) {
        return (
            <div className="mx-auto max-w-3xl p-6">
                <ErrorBox message={error} onRetry={reload} />
                <Link
                    to="/orders"
                    className="mt-4 inline-block text-sm text-brand-600"
                >
                    ← My orders
                </Link>
            </div>
        );
    }

    const { order, payment, shipment } = data;

    const canCancel = ['PENDING', 'PROCESSING'].includes(
        order.orderStatus
    );

    const needsPayment =
        !payment && order.orderStatus !== 'CANCELLED';

    const act = async (fn, successMessage) => {
        setBusy(true);

        try {
            await fn();
            toast.success(successMessage);
            await reload();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
            <Link
                to="/orders"
                className="text-sm text-slate-500 hover:text-brand-600"
            >
                ← My orders
            </Link>

            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Order #{order.orderId}
                    </h1>

                    <p className="text-sm text-slate-500">
                        Placed {formatDate(order.orderDate)}
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <StatusBadge status={order.orderStatus} />
                    <StatusBadge status={order.paymentStatus} />

                    {canCancel && (
                        <button
                            className="btn-secondary ml-2 text-red-600"
                            disabled={busy}
                            onClick={() =>
                                window.confirm('Cancel this order?') &&
                                act(
                                    () => api.cancelOrder(order.orderId),
                                    'Order cancelled'
                                )
                            }
                        >
                            Cancel order
                        </button>
                    )}
                </div>
            </div>

            {shipment && (
                <section className="card p-6">
                    <h2 className="mb-5 font-semibold text-slate-900">
                        Shipment tracking
                    </h2>

                    <ShipmentTimeline status={shipment.shipmentStatus} />

                    <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-4 text-sm sm:grid-cols-3">
                        <div>
                            <dt className="text-slate-500">Tracking number</dt>
                            <dd className="font-medium">
                                {shipment.trackingNumber || '—'}
                            </dd>
                        </div>

                        <div>
                            <dt className="text-slate-500">Courier</dt>
                            <dd className="font-medium">{shipment.courierName}</dd>
                        </div>

                        <div>
                            <dt className="text-slate-500">Estimated delivery</dt>
                            <dd className="font-medium">
                                {formatDay(shipment.estimatedDelivery)}
                            </dd>
                        </div>

                        <div className="sm:col-span-3">
                            <dt className="text-slate-500">Delivering to</dt>
                            <dd className="font-medium">
                                {shipment.shippingAddress}, {shipment.city},{' '}
                                {shipment.state} {shipment.postalCode},{' '}
                                {shipment.country}
                            </dd>
                        </div>
                    </dl>
                </section>
            )}

            <section className="card divide-y divide-slate-100">
                <h2 className="p-5 font-semibold text-slate-900">
                    Items
                </h2>

                {order.items?.map((item) => (
                    <div
                        key={item.orderItemId}
                        className="flex items-center justify-between gap-4 px-5 py-3 text-sm"
                    >
                        <div>
                            <Link
                                to={`/products/${item.productId}`}
                                className="font-medium text-slate-900 hover:text-brand-700"
                            >
                                {productMap.get(item.productId)?.productName ??
                                    `Product #${item.productId}`}
                            </Link>

                            <p className="text-slate-500">
                                {money(item.price)} × {item.quantity}
                            </p>
                        </div>

                        <span className="font-medium">
              {money(item.subtotal)}
            </span>
                    </div>
                ))}

                <div className="flex justify-between px-5 py-4 text-lg font-bold text-slate-900">
                    <span>Total</span>
                    <span>{money(order.totalAmount)}</span>
                </div>
            </section>

            <section className="card p-6">
                <h2 className="mb-3 font-semibold text-slate-900">
                    Payment
                </h2>

                {payment ? (
                    <dl className="grid gap-4 text-sm sm:grid-cols-4">
                        <div>
                            <dt className="text-slate-500">Method</dt>
                            <dd className="font-medium">
                                {titleCase(payment.paymentMethod)}
                            </dd>
                        </div>

                        <div>
                            <dt className="text-slate-500">Amount</dt>
                            <dd className="font-medium">
                                {money(payment.amount)}
                            </dd>
                        </div>

                        <div>
                            <dt className="text-slate-500">Status</dt>
                            <dd>
                                <StatusBadge status={payment.paymentStatus} />
                            </dd>
                        </div>

                        <div>
                            <dt className="text-slate-500">Transaction</dt>
                            <dd className="break-all font-medium">
                                {payment.transactionId}
                            </dd>
                        </div>
                    </dl>
                ) : needsPayment ? (
                    <div className="flex flex-wrap items-center gap-3">
                        <p className="text-sm text-slate-600">
                            This order has not been paid yet.
                        </p>

                        <select
                            className="input w-auto"
                            value={method}
                            onChange={(e) => setMethod(e.target.value)}
                        >
                            {PAYMENT_METHODS.map((paymentMethod) => (
                                <option key={paymentMethod} value={paymentMethod}>
                                    {titleCase(paymentMethod)}
                                </option>
                            ))}
                        </select>

                        <button
                            className="btn-primary"
                            disabled={busy}
                            onClick={() =>
                                act(
                                    () =>
                                        api.makePayment({
                                            orderId: order.orderId,
                                            userId: order.userId,
                                            amount: order.totalAmount,
                                            paymentMethod: method
                                        }),
                                    'Payment successful'
                                )
                            }
                        >
                            Pay {money(order.totalAmount)}
                        </button>
                    </div>
                ) : (
                    <p className="text-sm text-slate-500">
                        No payment recorded.
                    </p>
                )}
            </section>
        </div>
    );
}
