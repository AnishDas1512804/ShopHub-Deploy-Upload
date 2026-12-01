
import { useMemo, useState } from 'react';
import { api } from '../../api/services';
import {
    ErrorBox,
    Field,
    Modal,
    PageLoader,
    StatusBadge
} from '../../components/ui';
import { useToast } from '../../context/ToastContext';
import { useAsync } from '../../utils/hooks';
import { titleCase } from '../../utils/format';

const STATUSES = ['IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK'];

function InventoryForm({ item, products, onClose, onSaved }) {
    const editing = Boolean(item);
    const toast = useToast();

    const [form, setForm] = useState(
        editing
            ? { ...item }
            : {
                productId: products[0]?.productId ?? '',
                availableQuantity: 0,
                reservedQuantity: 0,
                warehouseLocation: 'Main Warehouse',
                status: 'IN_STOCK'
            }
    );

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const set = (key) => (e) =>
        setForm((current) => ({
            ...current,
            [key]: e.target.value
        }));

    const submit = async (e) => {
        e.preventDefault();
        setBusy(true);
        setError('');

        const body = {
            availableQuantity: Number(form.availableQuantity),
            reservedQuantity: Number(form.reservedQuantity),
            warehouseLocation: form.warehouseLocation.trim(),
            status: form.status
        };

        try {
            if (editing) {
                await api.updateInventory(item.inventoryId, body);
            } else {
                await api.createInventory({
                    ...body,
                    productId: Number(form.productId)
                });
            }

            toast.success('Inventory saved');
            onSaved();
        } catch (err) {
            setError(err.message);
            setBusy(false);
        }
    };

    return (
        <Modal
            title={editing ? `Edit inventory #${item.inventoryId}` : 'Add inventory'}
            onClose={onClose}
        >
            <form onSubmit={submit} className="space-y-4">
                {error && (
                    <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {!editing && (
                    <Field label="Product">
                        <select
                            className="input"
                            value={form.productId}
                            onChange={set('productId')}
                            required
                        >
                            {products.map((product) => (
                                <option
                                    key={product.productId}
                                    value={product.productId}
                                >
                                    {product.productName} (#{product.productId})
                                </option>
                            ))}
                        </select>
                    </Field>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Available">
                        <input
                            className="input"
                            type="number"
                            min="0"
                            value={form.availableQuantity}
                            onChange={set('availableQuantity')}
                            required
                        />
                    </Field>

                    <Field label="Reserved">
                        <input
                            className="input"
                            type="number"
                            min="0"
                            value={form.reservedQuantity}
                            onChange={set('reservedQuantity')}
                            required
                        />
                    </Field>
                </div>

                <Field label="Warehouse">
                    <input
                        className="input"
                        value={form.warehouseLocation}
                        onChange={set('warehouseLocation')}
                        required
                    />
                </Field>

                <Field label="Status">
                    <select
                        className="input"
                        value={form.status}
                        onChange={set('status')}
                    >
                        {STATUSES.map((status) => (
                            <option key={status} value={status}>
                                {titleCase(status)}
                            </option>
                        ))}
                    </select>
                </Field>

                <div className="flex justify-end gap-2 pt-2">
                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={onClose}
                    >
                        Cancel
                    </button>

                    <button className="btn-primary" disabled={busy}>
                        {busy ? 'Saving…' : 'Save'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

export default function AdminInventory() {
    const { data, loading, error, reload } = useAsync(async () => {
        const [inventory, products] = await Promise.all([
            api.getInventories(),
            api.getProducts()
        ]);

        return { inventory, products };
    });

    const toast = useToast();
    const [editing, setEditing] = useState(null);

    const nameOf = useMemo(
        () =>
            new Map(
                (data?.products ?? []).map((product) => [
                    product.productId,
                    product.productName
                ])
            ),
        [data]
    );

    const unstocked = useMemo(() => {
        const existingProductIds = new Set(
            (data?.inventory ?? []).map((item) => item.productId)
        );

        return (data?.products ?? []).filter(
            (product) => !existingProductIds.has(product.productId)
        );
    }, [data]);

    const remove = async (item) => {
        if (
            !window.confirm(
                `Delete inventory #${item.inventoryId}?`
            )
        ) {
            return;
        }

        try {
            await api.deleteInventory(item.inventoryId);
            toast.success('Inventory deleted');
            reload();
        } catch (err) {
            toast.error(err.message);
        }
    };

    if (loading) return <PageLoader />;

    if (error) {
        return <ErrorBox message={error} onRetry={reload} />;
    }

    return (
        <>
            <div className="mb-4 flex items-center justify-between gap-3">
                <p className="text-sm text-slate-500">
                    {data.inventory.length} records
                    {unstocked.length > 0 && (
                        <span className="text-amber-700">
              {' '}· {unstocked.length} product
                            {unstocked.length !== 1 ? 's' : ''} without stock record
            </span>
                    )}
                </p>

                <button
                    className="btn-primary"
                    disabled={unstocked.length === 0}
                    onClick={() => setEditing('new')}
                >
                    + Add inventory
                </button>
            </div>

            <div className="card overflow-x-auto">
                <table className="w-full">
                    <thead className="border-b border-slate-200 bg-slate-50">
                    <tr>
                        <th className="th">Product</th>
                        <th className="th">Available</th>
                        <th className="th">Reserved</th>
                        <th className="th">Warehouse</th>
                        <th className="th">Status</th>
                        <th className="th" />
                    </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                    {data.inventory.map((item) => (
                        <tr key={item.inventoryId}>
                            <td className="td font-medium text-slate-900">
                                {nameOf.get(item.productId) ??
                                    `Product #${item.productId}`}
                            </td>

                            <td className="td">{item.availableQuantity}</td>
                            <td className="td">{item.reservedQuantity}</td>
                            <td className="td">{item.warehouseLocation}</td>

                            <td className="td">
                                <StatusBadge status={item.status} />
                            </td>

                            <td className="td whitespace-nowrap text-right">
                                <button
                                    className="btn-ghost px-2 py-1"
                                    onClick={() => setEditing(item)}
                                >
                                    Edit
                                </button>

                                <button
                                    className="btn-ghost px-2 py-1 text-red-600"
                                    onClick={() => remove(item)}
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {editing && (
                <InventoryForm
                    item={editing === 'new' ? null : editing}
                    products={unstocked}
                    onClose={() => setEditing(null)}
                    onSaved={() => {
                        setEditing(null);
                        reload();
                    }}
                />
            )}
        </>
    );
}
