
import { useEffect, useMemo, useState } from "react";
import { api } from "../api/services";
import ProductCard from "../components/ProductCard";
import Loading from "../components/Loading";
import EmptyState from "../components/EmptyState";

export default function Home() {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadProducts() {
            try {
                setLoading(true);
                setLoadError("");

                const response = await api.getProducts();

                const list = Array.isArray(response)
                    ? response
                    : Array.isArray(response?.content)
                        ? response.content
                        : Array.isArray(response?.products)
                            ? response.products
                            : Array.isArray(response?.data)
                                ? response.data
                                : Array.isArray(response?.data?.content)
                                    ? response.data.content
                                    : [];

                console.log("Products API response:", response);
                console.log("Products extracted:", list);

                if (active) {
                    setProducts(list);
                }
            } catch (error) {
                console.error("Product loading error:", error);

                if (active) {
                    setLoadError(
                        error.message || "Unable to load products."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadProducts();

        return () => {
            active = false;
        };
    }, []);

    const filteredProducts = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) return products;

        return products.filter((product) => {
            const category =
                typeof product.category === "object"
                    ? product.category?.name ||
                    product.category?.categoryName ||
                    ""
                    : product.category || product.categoryName || "";

            const searchableText = [
                product.name,
                product.productName,
                product.title,
                product.description,
                category,
                product.brand,
                product.sku
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return searchableText.includes(keyword);
        });
    }, [products, search]);

    return (
        <main className="min-h-screen bg-slate-50">

            <section className="bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 text-white">
                <div className="page-container py-16 sm:py-20 lg:py-24">

                    <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-indigo-200">
                        Welcome to ShopHub
                    </p>

                    <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                        Find something
                        <span className="block text-indigo-200">
                            you will love.
                        </span>
                    </h1>

                    <p className="mt-5 max-w-xl text-base leading-7 text-indigo-100 sm:text-lg">
                        Explore our collection and discover products
                        that fit your everyday needs.
                    </p>

                    <a
                        href="#products"
                        className="mt-8 inline-flex items-center rounded-xl bg-white px-6 py-3 font-semibold text-indigo-700 transition hover:bg-indigo-50"
                    >
                        Explore products →
                    </a>

                </div>
            </section>

            <section
                id="products"
                className="page-container py-12 sm:py-16"
            >

                <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

                    <div>
                        <p className="text-sm font-semibold text-indigo-600">
                            OUR COLLECTION
                        </p>

                        <h2 className="section-title mt-2">
                            Explore products
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            Discover something new for yourself.
                        </p>
                    </div>

                    <div className="w-full sm:max-w-sm">
                        <label
                            htmlFor="product-search"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Search products
                        </label>

                        <input
                            id="product-search"
                            type="search"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search by name or category..."
                            className="input"
                        />
                    </div>

                </div>

                {loading ? (
                    <Loading message="Loading products..." />
                ) : loadError ? (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
                        <p className="font-medium text-red-700">
                            {loadError}
                        </p>

                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="btn-secondary mt-4"
                        >
                            Try again
                        </button>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <EmptyState
                        icon="🔎"
                        title={
                            search
                                ? "No matching products"
                                : "No products available"
                        }
                        description={
                            search
                                ? "Try another product name or category."
                                : "Products will appear here when available."
                        }
                        actionLabel={search ? "Clear search" : undefined}
                        onAction={
                            search ? () => setSearch("") : undefined
                        }
                    />
                ) : (
                    <>
                        <p className="mb-5 text-sm text-slate-500">
                            {filteredProducts.length} products found
                        </p>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                            {filteredProducts.map((product, index) => (
                                <ProductCard
                                    key={
                                        product.productId ??
                                        product.id ??
                                        index
                                    }
                                    product={product}
                                />
                            ))}

                        </div>
                    </>
                )}

            </section>
        </main>
    );
}
