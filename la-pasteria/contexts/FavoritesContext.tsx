
import React, { createContext, useState, useContext, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';
import { Product } from '../types';

interface FavoritesContextType {
  favorites: number[]; // Array of Product IDs
  toggleFavorite: (product: Product) => Promise<void>;
  isFavorite: (productId: number) => boolean;
  loading: boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const { session } = useAuth();

  useEffect(() => {
    if (session) {
      fetchFavorites();
    } else {
      setFavorites([]);
      setLoading(false);
    }
  }, [session]);

  const fetchFavorites = async () => {
    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('product_id');
      
      if (error) throw error;
      setFavorites(data.map((f: any) => f.product_id));
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (product: Product) => {
    if (!session) {
        alert("Debes iniciar sesión para guardar favoritos");
        return;
    }

    const exists = favorites.includes(product.id);
    
    // Optimistic Update (UI updates immediately)
    if (exists) {
        setFavorites(prev => prev.filter(id => id !== product.id));
    } else {
        setFavorites(prev => [...prev, product.id]);
    }

    try {
        if (exists) {
            await supabase.from('favorites').delete().eq('user_id', session.user.id).eq('product_id', product.id);
        } else {
            await supabase.from('favorites').insert({ user_id: session.user.id, product_id: product.id });
        }
    } catch (error) {
        console.error("Error toggling favorite:", error);
        // Rollback if error
        fetchFavorites(); 
    }
  };

  const isFavorite = (productId: number) => favorites.includes(productId);

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite, loading }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
