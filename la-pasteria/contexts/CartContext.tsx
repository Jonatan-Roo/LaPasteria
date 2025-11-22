
import React, { createContext, useState, useContext, useEffect } from 'react';
import { Product, CartItem } from '../types';

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity: number, pastaType?: 'crudo' | 'cocido', size?: 'entera' | 'media') => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  clearCart: () => void;
  total: number;
  itemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);

  // Persist cart to local storage
  useEffect(() => {
    const savedCart = localStorage.getItem('tastly_cart');
    if (savedCart) {
      setItems(JSON.parse(savedCart));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('tastly_cart', JSON.stringify(items));
  }, [items]);

  const addToCart = (product: Product, quantity: number, pastaType?: 'crudo' | 'cocido', size?: 'entera' | 'media') => {
    setItems((prev) => {
      // Calculate price based on size (Media = 50%)
      let finalPrice = product.precio;
      if (size === 'media') {
        finalPrice = product.precio / 2;
      }

      const existingItemIndex = prev.findIndex(
        (item) => item.id === product.id && 
                  item.selectedPastaType === pastaType &&
                  item.selectedSize === size
      );

      if (existingItemIndex > -1) {
        const newItems = [...prev];
        newItems[existingItemIndex].cantidad += quantity;
        return newItems;
      } else {
        return [
          ...prev,
          {
            ...product,
            precio: finalPrice, // Store the adjusted price
            cartItemId: Math.random().toString(36).substr(2, 9),
            cantidad: quantity,
            selectedPastaType: pastaType,
            selectedSize: size,
          },
        ];
      }
    });
  };

  const updateQuantity = (cartItemId: string, delta: number) => {
    setItems((prev) => 
      prev.map(item => {
        if (item.cartItemId === cartItemId) {
          const newQuantity = Math.max(1, item.cantidad + delta);
          return { ...item, cantidad: newQuantity };
        }
        return item;
      })
    );
  };

  const removeFromCart = (cartItemId: string) => {
    setItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const total = items.reduce((sum, item) => sum + item.precio * item.cantidad, 0);
  const itemCount = items.reduce((count, item) => count + item.cantidad, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, total, itemCount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};