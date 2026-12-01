
import { Link } from 'react-router-dom';
import { api } from '../../api/services';
import {
    ErrorBox,
    PageLoader,
    StatusBadge
} from '../../components/ui';
import { useToast } from '../../context/ToastContext';
import { useAsync } from '../../utils/hooks';
import {
    formatDate,
    money,
    titleCase
} from '../../utils/format';

const ORDER_STATUSES = [
    'PENDING',
    'PROCESSING',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED'
];

const SHIPMENT_STATUSES = [
    'PENDING',
    'PROCESSING',
    'PACKED',
    'SHIPPED',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
    'RETURNED'
];

function StatusSelect({ value, options, onChange }) {
    return (
        <select
            className="input w-auto py-1"
            value={value}
            onChange={(e) => onChange(e.target.value)}
        >
            {options.map((option) => (
                <option key={option} value={option}>
                    {titleCase(option)}
                </option>
            ))}
        </select>
    );
}

function useTable(loader) {
    const state = useAsync(loader);
    const toast = useToast();

    const mutate = async (fn, message) => {
        try {
            await fn();
            toast.success(message);
            state.reload();
        } catch (err) {
            toast.error(err.message);
        }
    };

    return { ...state, mutate };
}

function Table({ head, children }) {
    return (
        <div className="card overflow-x-auto">
            <table className="w-full">
                <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                    {head.map((heading) => (
                        <th key={heading} className="th">
                            {heading}
                        </th>
                    ))}
                </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                {children}
                </tbody>
            </table>
        </div>
    );
}

export function OrdersTab() {
    const {
        data,
        loading,
        error,
        reload,
        mutate
    } = useTable(() => api.getOrders());

    if (loading) return <PageLoader />;

    if (error) {
        return <ErrorBox message={error} onRetry={reload} />;
    }

    const rows = [...data].sort(
        (a, b) => b.orderId - a.orderId
    );

    return (
        <Table
            head={[
                'Order',
                'User',
                'Date',
                'Total',
                'Payment',
                'Status'
            ]}
        >
            {rows.map((order) => (
                <tr key={order.orderId}>
                    <td className="td">
                        <Link
                            to={`/orders/${order.orderId}`}
                            className="font-medium text-brand-600 hover:underline"
                        >
                            #{order.orderId}
                        </Link>
                    </td>

                    <td className="td">User #{order.userId}</td>
                    <td className="td">{formatDate(order.orderDate)}</td>
                    <td className="td">{money(order.totalAmount)}</td>

                    <td className="td">
                        <StatusBadge status={order.paymentStatus} />
                    </td>

                    <td className="td">
                        <StatusSelect
                            value={order.orderStatus}
                            options={ORDER_STATUSES}
                            onChange={(status) =>
                                mutate(
                                    () =>
                                        api.updateOrderStatus(
                                            order.orderId,
                                            status
                                        ),
                                    `Order #${order.orderId} → ${titleCase(status)}`
                                )
                            }
                        />
                    </td>
                </tr>
            ))}

            {rows.length === 0 && (
                <tr>
                    <td
                        className="td text-center text-slate-500"
                        colSpan={6}
                    >
                        No orders yet.
                    </td>
                </tr>
            )}
        </Table>
    );
}

export function ShipmentsTab() {
    const {
        data,
        loading,
        error,
        reload,
        mutate
    } = useTable(() => api.getShipments());

    if (loading) return <PageLoader />;

    if (error) {
        return <ErrorBox message={error} onRetry={reload} />;
    }

    return (
        <Table
            head={[
                'Shipment',
                'Order',
                'Tracking',
                'Destination',
                'Est. delivery',
                'Status'
            ]}
        >
            {data.map((shipment) => (
                <tr key={shipment.shipmentId}>
                    <td className="td font-medium">
                        #{shipment.shipmentId}
                    </td>

                    <td className="td">
                        <Link
                            to={`/orders/${shipment.orderId}`}
                            className="text-brand-600 hover:underline"
                        >
                            #{shipment.orderId}
                        </Link>
                    </td>

                    <td className="td">
                        {shipment.trackingNumber}
                        <p className="text-xs text-slate-500">
                            {shipment.courierName}
                        </p>
                    </td>

                    <td className="td">
                        {shipment.city}, {shipment.state}
                    </td>

                    <td className="td">
                        {shipment.estimatedDelivery ?? '—'}
                    </td>

                    <td className="td">
                        <StatusSelect
                            value={shipment.shipmentStatus}
                            options={SHIPMENT_STATUSES}
                            onChange={(status) =>
                                mutate(
                                    () =>
                                        api.updateShipmentStatus(
                                            shipment.shipmentId,
                                            status
                                        ),
                                    `Shipment #${shipment.shipmentId} → ${titleCase(status)}`
                                )
                            }
                        />
                    </td>
                </tr>
            ))}

            {data.length === 0 && (
                <tr>
                    <td
                        className="td text-center text-slate-500"
                        colSpan={6}
                    >
                        No shipments yet.
                    </td>
                </tr>
            )}
        </Table>
    );
}

export function PaymentsTab() {
    const {
        data,
        loading,
        error,
        reload
    } = useTable(() => api.getPayments());

    if (loading) return <PageLoader />;

    if (error) {
        return <ErrorBox message={error} onRetry={reload} />;
    }

    const rows = [...data].sort(
        (a, b) => b.paymentId - a.paymentId
    );

    return (
        <Table
            head={[
                'Payment',
                'Order',
                'User',
                'Method',
                'Amount',
                'Status',
                'Date'
            ]}
        >
            {rows.map((payment) => (
                <tr key={payment.paymentId}>
                    <td className="td">
            <span className="font-medium">
              #{payment.paymentId}
            </span>

                        <p className="text-xs text-slate-500">
                            {payment.transactionId}
                        </p>
                    </td>

                    <td className="td">
                        <Link
                            to={`/orders/${payment.orderId}`}
                            className="text-brand-600 hover:underline"
                        >
                            #{payment.orderId}
                        </Link>
                    </td>

                    <td className="td">
                        User #{payment.userId}
                    </td>

                    <td className="td">
                        {titleCase(payment.paymentMethod)}
                    </td>

                    <td className="td">
                        {money(payment.amount)}
                    </td>

                    <td className="td">
                        <StatusBadge status={payment.paymentStatus} />
                    </td>

                    <td className="td">
                        {formatDate(payment.paymentDate)}
                    </td>
                </tr>
            ))}

            {rows.length === 0 && (
                <tr>
                    <td
                        className="td text-center text-slate-500"
                        colSpan={7}
                    >
                        No payments yet.
                    </td>
                </tr>
            )}
        </Table>
    );
}
