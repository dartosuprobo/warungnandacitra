import React, { createContext, useState, useContext } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = (product) => {
    const existing = cartItems.find(item => item.id === product.id);
    if (product.stock != null && (existing?.quantity ?? 0) >= Number(product.stock)) return false;

    setCartItems(prevItems => existing
      ? prevItems.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      : [...prevItems, { ...product, quantity: 1 }]);
    return true;
  };

  const removeFromCart = (productId) => {
    setCartItems(prevItems => {
      const exist = prevItems.find(item => item.id === productId);
      if (!exist || exist.quantity === 1) {
        return prevItems.filter(item => item.id !== productId);
      } else {
        return prevItems.map(item =>
          item.id === productId ? { ...item, quantity: item.quantity - 1 } : item
        );
      }
    });
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};