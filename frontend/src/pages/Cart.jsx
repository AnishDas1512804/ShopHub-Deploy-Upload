
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/services';
import {
    EmptyState,
    PageHeader,
    PageLoader,
    ProductImage,
    QuantityStepper,
} from '../components/ui';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useAsync } from '../utils/hooks';
import { money } from '../utils/format';

export default function Cart() {
    const {
        items,
        total,
        loading,
        updateItem,
        removeItem,
        clear,
    } = useCart();

    const { data: products } = useAsync(
        () => api.getProducts().catch(() => [])
    );

    const toast = useToast();
    const navigate = useNavigate();

    const [busyId, setBusyId] = useState(null);

    const productMap = useMemo(
        () =>
            new Map(
                (products ?? []).map((product) => [
                    product.productId,
                    product,
                ])
            ),
        [products]
    );

    const run = async (id, fn) => {
        setBusyId(id);

        try {
            await fn();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusyId(null);
        }
    };

    if (loading && items.length === 0) {
        return <PageLoader />;
    }

    if (items.length === 0) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-12">
                <EmptyState
                    title="Your cart is empty"
                    text="Looks like you haven't added anything yet."
                    action={
                        <Link to="/" className="btn-primary">
                            Start shopping
                        </Link>
                    }
                />
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
            <PageHeader
                title="Shopping cart"
                subtitle={`${items.length} item${items.length !== 1 ? 's' : ''}`}
                actions={
                    <button
                        className="btn-ghost text-red-600 hover:bg-red-50"
                        onClick={() => run('clear', clear)}
                    >
                        Clear cart
                    </button>
                }
            />

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="card divide-y divide-slate-100 lg:col-span-2">
                    {items.map((item) => {
                        const product = productMap.get(item.productId);
                        const busy = busyId === item.cartItemId;

                        return (
                            <div
                                key={item.cartItemId}
                                className={`flex gap-4 p-4 ${
                                    busy ? 'opacity-60' : ''
                                }`}
                            >
                                <Link
                                    to={`/products/${item.productId}`}
                                    className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100"
                                >
                                    <ProductImage
                                        product={
                                            product ?? {
                                                productId: item.productId,
                                                productName: `#${item.productId}`,
                                            }
                                        }
                                        className="h-full w-full"
                                    />
                                </Link>

                                <div className="flex min-w-0 flex-1 flex-col">
                                    <div className="flex justify-between gap-2">
                                        <Link
                                            to={`/products/${item.productId}`}
                                            className="font-semibold text-slate-900 hover:text-brand-700"
                                        >
                                            {product?.productName ??
                                                `Product #${item.productId}`}
                                        </Link>

                                        <span className="font-semibold">
                      {money(item.subtotal)}
                    </span>
                                    </div>

                                    <p className="text-sm text-slate-500">
                                        {money(item.price)} each
                                    </p>

                                    <div className="mt-auto flex items-center justify-between pt-3">
                                        <QuantityStepper
                                            value={item.quantity}
                                            disabled={busy}
                                            onChange={(quantity) =>
                                                run(item.cartItemId, () =>
                                                    updateItem(item.cartItemId, quantity)
                                                )
                                            }
                                        />

                                        <button
                                            className="text-sm text-slate-500 hover:text-red-600"
                                            disabled={busy}
                                            onClick={() =>
                                                run(item.cartItemId, () =>
                                                    removeItem(item.cartItemId)
                                                )
                                            }
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <aside className="card h-fit space-y-4 p-6">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Order summary
                    </h2>

                    <div className="flex justify-between text-sm text-slate-600">
                        <span>Subtotal</span>
                        <span>{money(total)}</span>
                    </div>

                    <div className="flex justify-between text-sm text-slate-600">
                        <span>Shipping</span>
                        <span>Calculated by courier</span>
                    </div>

                    <div className="flex justify-between border-t border-slate-100 pt-4 text-lg font-bold text-slate-900">
                        <span>Total</span>
                        <span>{money(total)}</span>
                    </div>

                    <button
                        className="btn-primary w-full py-2.5"
                        onClick={() => navigate('/checkout')}
                    >
                        Proceed to checkout
                    </button>
                </aside>
            </div>
        </div>
    );
}
