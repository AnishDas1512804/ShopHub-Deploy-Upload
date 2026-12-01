
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { formatPrice, getImageUrl } from "../utils/format.js";
import { Link } from "react-router-dom";

export default function ProductCard({ product }) {
    const { addItem } = useCart();
    const { isAuthenticated } = useAuth();
    const { success, error } = useToast();

    const productId = product?.productId ?? product?.id;
    const name = product?.productName ?? product?.name ?? "Untitled Product";
    const price = product?.price ?? product?.productPrice;
    const stock = Number(
        product?.quantity ?? product?.stockQuantity ?? 0
    );

    const outOfStock = stock <= 0;

    const imageUrl = getImageUrl(
        product?.imageUrl ?? product?.image
    );

    async function handleAddToCart(event) {
        event.preventDefault();
        event.stopPropagation();

        if (!isAuthenticated) {
            error("Please log in to add products to your cart.");
            return;
        }

        if (outOfStock) {
            error("This product is currently out of stock.");
            return;
        }

        try {
            await addItem(productId, 1);
            success("Product added to your cart.");
        } catch (err) {
            error(err?.message || "Unable to add this product to your cart.");
        }
    }

    if (!productId) {
        return null;
    }

    return (
        <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg">
            <Link to={`/products/${productId}`} className="block">
                <div className="relative aspect-square overflow-hidden bg-slate-100">
                    <img
                        src={imageUrl || "/placeholder-product.svg"}
                        alt={name}
                        loading="lazy"
                        onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = "/placeholder-product.svg";
                        }}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    {outOfStock && (
                        <span className="absolute left-3 top-3 rounded-full bg-slate-900/85 px-3 py-1 text-xs font-semibold text-white">
                            Out of stock
                        </span>
                    )}
                </div>
            </Link>

            <div className="p-4">
                <Link to={`/products/${productId}`}>
                    <h3 className="line-clamp-2 min-h-10 font-semibold text-slate-900 transition hover:text-indigo-600">
                        {name}
                    </h3>
                </Link>

                <p className="mt-2 text-xl font-bold text-indigo-600">
                    {formatPrice(price)}
                </p>

                {product?.category && (
                    <p className="mt-1 text-xs text-slate-500">
                        {product.category}
                    </p>
                )}

                <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={outOfStock}
                    className="btn-primary mt-4 w-full"
                >
                    {outOfStock ? "Out of stock" : "Add To Cart"}
                </button>
            </div>
        </article>
    );
}
