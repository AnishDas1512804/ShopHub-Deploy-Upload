import {createContext, useCallback, useContext, useEffect, useMemo, useState} from "react";
import {useAuth} from "./AuthContext.jsx";
import {api} from "../api/services.js";

const CartContext = createContext(null);

async function ensureCart(userId){
    try{
        return await api.getCartByUser(userId);
    } catch {
        return await api.createCart(userId);
    }

}

export function CartProvider({children}){
    const {user} = useAuth();
    const userId = user?.userId;

    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const refresh = useCallback(async () => {
        if(!userId){
            setCart(null);
            setError('');
            setLoading(false);
            return;
        }

        setLoading(true);
        setError('');

        try{
            const result = await ensureCart(userId);
            setCart(result);

        }catch(err){
            setCart(null);
            setError(err?.message || 'Unable to load your cart.');
        }finally{
            setLoading(false);
        }
    },[userId]);

    useEffect(() => {
        refresh();

    },[refresh]);


    const addItem = useCallback(
        async (productId, quantity = 1) => {
            if(!userId){
                throw new Error('Please sign in to add items to your cart.');
            }

            if(!Number.isInteger(quantity) || quantity < 1){
                throw new Error('Quantity must be at least 1.');
            }

            const currentCart = cart ?? (await ensureCart(userId));

            const updatedCart = await api.addCartItem(
                currentCart.cartId,
                productId,
                quantity
            );

            setCart(updatedCart);
            setError('');

            return updatedCart;
        },
        [cart, userId]
    );

    const updateItem = useCallback(async(itemId, quantity) => {
        if(!Number.isInteger(quantity) || quantity < 1){
            throw new Error('Quantity must be at least 1.');
        }

        const updatedCart = await api.updateCartItem(itemId, quantity);
        setCart(updatedCart);
        setError('');

        return updatedCart;
    },[]);

    const removeItem = useCallback(async(itemId) => {
        const updatedCart = await api.removeCartItem(itemId);
        setCart(updatedCart);
        setError('');

        return updatedCart;
    },[]);

    const clear = useCallback(async () => {
        if(!cart) return;

        try{
            await api.clearCart(cart.cartId);
            await refresh();
        } catch (err){
            setError(err?.message || 'Unable to clear your cart.');
            throw err;
        }
    },[cart, refresh]);

    const items = cart?.cartItems ?? [];

    const count = items.reduce(
        (total, item) => total + (Number(item.quantity) || 0),
        0
    );

    const total = Number(cart?.totalAmount) || 0;

    const value = useMemo(
        () => ({
            cart,
            items,
            count,
            total,
            loading,
            error,
            refresh,
            addItem,
            updateItem,
            removeItem,
            clear,
        }),
        [cart,
              items,
              count,
              total,
              loading,
              error,
              refresh,
              addItem,
              updateItem,
              removeItem,
              clear,
        ]
    );

    return(
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => {
    const context = useContext(CartContext);

    if(!context){
        throw new Error(
            'useCart must be used inside a CartProvider.'
        );
    }

    return context;
}