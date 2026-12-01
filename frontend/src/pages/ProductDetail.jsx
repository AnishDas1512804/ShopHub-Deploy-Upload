
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/services';
import {
    ErrorBox,
    PageLoader,
    ProductImage,
    QuantityStepper,
    StatusBadge,
} from '../components/ui';
import { useAddToCart, useAsync } from '../utils/hooks';
import { money } from '../utils/format';

export default function ProductDetail() {
    const { id } = useParams();

    const {
        data: product,
        loading,
        error,
        reload,
    } = useAsync(() => api.getProduct(id), [id]);

    const { data: inventory } = useAsync(
        () => api.getInventoryByProduct(id).catch(() => null),
        [id]
    );

    const { add, addingId } = useAddToCart();
    const [qty, setQty] = useState(1);

    if (loading) return <PageLoader />;

    if (error) {
        return (
            <div className="mx-auto max-w-3xl p-6">
                <ErrorBox message={error} onRetry={reload} />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="mx-auto max-w-3xl p-6">
                <ErrorBox message="Product not found." />
            </div>
        );
    }

    const available = inventory
        ? inventory.availableQuantity
        : product.quantity;

    const outOfStock = available != null && available <= 0;

    return (
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
            <Link
                to="/"
                className="text-sm text-slate-500 hover:text-brand-600"
            >
                ← Back to shop
            </Link>

            <div className="card mt-4 grid gap-8 overflow-hidden p-6 md:grid-cols-2">
                <div className="aspect-square overflow-hidden rounded-xl bg-slate-100">
                    <ProductImage
                        product={product}
                        className="h-full w-full"
                    />
                </div>

                <div className="flex flex-col">
                    <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                        {product.category}
                    </p>

                    <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                        {product.productName}
                    </h1>

                    <p className="mt-1 text-slate-500">
                        by {product.brand}
                    </p>

                    <p className="mt-5 text-3xl font-bold text-slate-900">
                        {money(product.price)}
                    </p>

                    <div className="mt-3">
                        {outOfStock ? (
                            <StatusBadge status="OUT_OF_STOCK" />
                        ) : available != null && available <= 5 ? (
                            <StatusBadge status="LOW_STOCK" />
                        ) : (
                            <StatusBadge status="IN_STOCK" />
                        )}

                        {!outOfStock && available != null && (
                            <span className="ml-2 text-sm text-slate-500">
                {available} available
              </span>
                        )}
                    </div>

                    <p className="mt-5 whitespace-pre-line leading-relaxed text-slate-600">
                        {product.description}
                    </p>

                    <div className="mt-auto flex flex-wrap items-center gap-3 pt-8">
                        <QuantityStepper
                            value={qty}
                            onChange={setQty}
                            max={available > 0 ? available : 99}
                            disabled={outOfStock}
                        />

                        <button
                            className="btn-primary px-6 py-2.5"
                            disabled={
                                outOfStock || addingId === product.productId
                            }
                            onClick={() => add(product, qty)}
                        >
                            {addingId === product.productId
                                ? 'Adding…'
                                : outOfStock
                                    ? 'Out of stock'
                                    : 'Add to cart'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
