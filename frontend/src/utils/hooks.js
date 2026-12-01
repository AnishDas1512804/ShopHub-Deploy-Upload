
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

export function useAsync(fn, deps = []) {
    const [state, setState] = useState({
        data: null,
        loading: true,
        error: null,
    });

    const fnRef = useRef(fn);
    fnRef.current = fn;

    const run = useCallback(async () => {
        setState((current) => ({
            ...current,
            loading: true,
            error: null,
        }));

        try {
            const data = await fnRef.current();

            setState({
                data,
                loading: false,
                error: null,
            });
        } catch (err) {
            setState({
                data: null,
                loading: false,
                error: err.message || "Something went wrong",
            });
        }
    }, []);

    useEffect(() => {
        run();
    }, deps);

    return {
        ...state,
        reload: run,
    };
}

export function useAddToCart() {
    const { isAuthenticated } = useAuth();
    const { addItem } = useCart();
    const toast = useToast();
    const navigate = useNavigate();
    const location = useLocation();

    const [addingId, setAddingId] = useState(null);

    const add = useCallback(
        async (product, quantity = 1) => {
            if (!isAuthenticated) {
                toast.info("Please sign in to add items to your cart.");

                navigate("/login", {
                    state: { from: location.pathname },
                });

                return false;
            }

            setAddingId(product.productId);

            try {
                await addItem(product.productId, quantity);
                toast.success(`${product.productName} added to cart`);
                return true;
            } catch (err) {
                toast.error(err.message || "Unable to add product to cart");
                return false;
            } finally {
                setAddingId(null);
            }
        },
        [isAuthenticated, addItem, toast, navigate, location.pathname]
    );

    return {
        add,
        addingId,
    };
}
