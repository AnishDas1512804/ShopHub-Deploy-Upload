
import { useState } from 'react';
import { api } from '../../api/services';
import {
    ErrorBox,
    Field,
    Modal,
    PageLoader,
    ProductImage,
    StatusBadge
} from '../../components/ui';
import { useToast } from '../../context/ToastContext';
import { useAsync } from '../../utils/hooks';
import { money } from '../../utils/format';

const blank = {
    productName: '',
    description: '',
    price: '',
    quantity: 0,
    category: '',
    brand: '',
    imageUrl: '',
    active: true
};

function ProductForm({ product, onClose, onSaved }) {
    const editing = Boolean(product);
    const toast = useToast();

    const [form, setForm] = useState(
        editing
            ? {
                ...blank,
                ...product,
                imageUrl: product.imageUrl ?? ''
            }
            : blank
    );

    const [createStock, setCreateStock] = useState(true);
    const [warehouse, setWarehouse] = useState('Main Warehouse');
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
            productName: form.productName.trim(),
            description: form.description.trim(),
            price: Number(form.price),
            quantity: Number(form.quantity),
            category: form.category.trim(),
            brand: form.brand.trim(),
            imageUrl: form.imageUrl.trim() || null
        };

        try {
            if (editing) {
                await api.updateProduct(product.productId, {
                    ...body,
                    active: Boolean(form.active)
                });
            } else {
                const created = await api.createProduct(body);

                if (createStock) {
                    await api.createInventory({
                        productId: created.productId,
                        availableQuantity: body.quantity,
                        reservedQuantity: 0,
                        warehouseLocation:
                            warehouse.trim() || 'Main Warehouse',
                        status:
                            body.quantity > 0
                                ? 'IN_STOCK'
                                : 'OUT_OF_STOCK'
                    });
                }
            }

            toast.success(
                editing ? 'Product updated' : 'Product created'
            );

            onSaved();
        } catch (err) {
            setError(err.message);
            setBusy(false);
        }
    };

    return (
        <Modal
            title={editing ? 'Edit product' : 'Add product'}
            onClose={onClose}
            wide
        >
            <form onSubmit={submit} className="space-y-4">
                {error && (
                    <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <Field label="Name">
                    <input
                        className="input"
                        value={form.productName}
                        onChange={set('productName')}
                        required
                    />
                </Field>

                <Field label="Description">
          <textarea
              className="input min-h-20"
              value={form.description}
              onChange={set('description')}
              required
          />
                </Field>

                <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Price (₹)">
                        <input
                            className="input"
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={form.price}
                            onChange={set('price')}
                            required
                        />
                    </Field>

                    <Field label="Quantity">
                        <input
                            className="input"
                            type="number"
                            min="0"
                            value={form.quantity}
                            onChange={set('quantity')}
                            required
                        />
                    </Field>

                    <Field label="Category">
                        <input
                            className="input"
                            value={form.category}
                            onChange={set('category')}
                            required
                        />
                    </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Brand">
                        <input
                            className="input"
                            value={form.brand}
                            onChange={set('brand')}
                            required
                        />
                    </Field>

                    <Field label="Image URL">
                        <input
                            className="input"
                            type="url"
                            value={form.imageUrl}
                            onChange={set('imageUrl')}
                            placeholder="https://…"
                        />
                    </Field>
                </div>

                {editing ? (
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={Boolean(form.active)}
                            onChange={(e) =>
                                setForm((current) => ({
                                    ...current,
                                    active: e.target.checked
                                }))
                            }
                        />
                        Active (visible in shop)
                    </label>
                ) : (
                    <div className="rounded-lg bg-slate-50 p-3">
                        <label className="flex items-center gap-2 text-sm font-medium">
                            <input
                                type="checkbox"
                                checked={createStock}
                                onChange={(e) =>
                                    setCreateStock(e.target.checked)
                                }
                            />
                            Also create an inventory record
                        </label>

                        {createStock && (
                            <input
                                className="input mt-2"
                                value={warehouse}
                                onChange={(e) => setWarehouse(e.target.value)}
                                placeholder="Warehouse location"
                            />
                        )}

                        <p className="mt-2 text-xs text-slate-500">
                            Required for customers to be able to order this product.
                        </p>
                    </div>
                )}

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

export default function AdminProducts() {
    const {
        data,
        loading,
        error,
        reload
    } = useAsync(() => api.getProducts());

    const toast = useToast();
    const [editing, setEditing] = useState(null);

    const remove = async (product) => {
        if (
            !window.confirm(
                `Delete "${product.productName}"?`
            )
        ) {
            return;
        }

        try {
            await api.deleteProduct(product.productId);
            toast.success('Product deleted');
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
            <div className="mb-4 flex justify-between">
                <p className="text-sm text-slate-500">
                    {data.length} products
                </p>

                <button
                    className="btn-primary"
                    onClick={() => setEditing('new')}
                >
                    + Add product
                </button>
            </div>

            <div className="card overflow-x-auto">
                <table className="w-full">
                    <thead className="border-b border-slate-200 bg-slate-50">
                    <tr>
                        <th className="th">Product</th>
                        <th className="th">Category</th>
                        <th className="th">Price</th>
                        <th className="th">Qty</th>
                        <th className="th">Status</th>
                        <th className="th" />
                    </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                    {data.map((product) => (
                        <tr key={product.productId}>
                            <td className="td">
                                <div className="flex items-center gap-3">
                                    <ProductImage
                                        product={product}
                                        className="h-10 w-10 shrink-0 rounded-md !text-base"
                                    />

                                    <div>
                                        <p className="font-medium text-slate-900">
                                            {product.productName}
                                        </p>

                                        <p className="text-xs text-slate-500">
                                            #{product.productId} · {product.brand}
                                        </p>
                                    </div>
                                </div>
                            </td>

                            <td className="td">{product.category}</td>
                            <td className="td">{money(product.price)}</td>
                            <td className="td">{product.quantity}</td>

                            <td className="td">
                                <StatusBadge
                                    status={
                                        product.active === false
                                            ? 'CANCELLED'
                                            : 'SUCCESS'
                                    }
                                />
                            </td>

                            <td className="td whitespace-nowrap text-right">
                                <button
                                    className="btn-ghost px-2 py-1"
                                    onClick={() => setEditing(product)}
                                >
                                    Edit
                                </button>

                                <button
                                    className="btn-ghost px-2 py-1 text-red-600"
                                    onClick={() => remove(product)}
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
                <ProductForm
                    product={editing === 'new' ? null : editing}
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
