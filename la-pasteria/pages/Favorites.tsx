
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { useFavorites } from '../contexts/FavoritesContext';
import { supabase } from '../supabaseClient';
import { Product } from '../types';

const Favorites: React.FC = () => {
  const { favorites, isFavorite, toggleFavorite } = useFavorites();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFavoriteProducts = async () => {
      if (favorites.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from('products')
        .select('*')
        .in('id', favorites);

      if (data) setProducts(data);
      setLoading(false);
    };

    fetchFavoriteProducts();
  }, [favorites]);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = 'https://placehold.co/200?text=Sin+Imagen';
  };

  return (
    <Layout title="Mis Favoritos" showBack>
      <div className="px-5 py-2 min-h-[60vh]">
        {loading ? (
           <div className="flex justify-center mt-20"><i className="fas fa-spinner fa-spin text-2xl text-primary"></i></div>
        ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center">
                <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-4">
                    <i className="far fa-heart text-3xl text-primary/50"></i>
                </div>
                <h3 className="font-bold text-gray-900 text-lg">Sin favoritos aún</h3>
                <p className="text-gray-400 text-sm max-w-[200px] mt-2">Guardá los platos que más te gusten tocando el corazón.</p>
                <button onClick={() => navigate('/')} className="mt-6 text-primary font-bold text-sm underline">Ir al Menú</button>
            </div>
        ) : (
            <div className="grid grid-cols-1 gap-4">
                {products.map(product => (
                    <div key={product.id} className="bg-white p-4 rounded-3xl flex items-center gap-4 shadow-sm border border-gray-100 relative">
                         <div 
                            className="w-20 h-20 shrink-0 rounded-2xl overflow-hidden bg-gray-100 cursor-pointer"
                            onClick={() => navigate(`/product/${product.id}`)}
                        >
                            <img 
                                src={product.imagen_url || ''} 
                                alt={product.nombre} 
                                className="w-full h-full object-cover"
                                onError={handleImageError}
                            />
                         </div>
                         <div className="flex-1" onClick={() => navigate(`/product/${product.id}`)}>
                             <h4 className="font-bold text-gray-900">{product.nombre}</h4>
                             <p className="text-primary font-bold mt-1">${product.precio}</p>
                         </div>
                         <button 
                            onClick={() => toggleFavorite(product)}
                            className="w-10 h-10 flex items-center justify-center text-primary bg-red-50 rounded-full active:scale-90 transition"
                         >
                             <i className="fas fa-heart"></i>
                         </button>
                    </div>
                ))}
            </div>
        )}
      </div>
    </Layout>
  );
};

export default Favorites;
