
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { supabase } from '../supabaseClient';
import { Product, Category } from '../types';

const Menu: React.FC = () => {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!categoryId) return;

      setLoading(true);
      
      // Fetch category name
      const { data: catData } = await supabase
        .from('categories')
        .select('*')
        .eq('id', categoryId)
        .single();
      setCategory(catData);

      // Fetch products
      const { data: prodData } = await supabase
        .from('products')
        .select('*')
        .eq('category_id', categoryId)
        .eq('disponible', true)
        .order('nombre');
      
      if (prodData) setProducts(prodData);
      setLoading(false);
    };

    fetchData();
  }, [categoryId]);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = 'https://placehold.co/200?text=Sin+Imagen';
  };

  return (
    <Layout title={category?.nombre} showBack>
      {loading ? (
         <div className="flex justify-center mt-20"><i className="fas fa-spinner fa-spin text-2xl text-primary"></i></div>
      ) : (
        /* Responsive Grid: 1 col mobile, 2 cols tablet (md), 3 cols desktop (lg) */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2 px-5 select-none">
          {products.length === 0 ? (
            <p className="text-center text-gray-500 col-span-full">No hay productos disponibles en esta categoría.</p>
          ) : (
            products.map((product) => (
              <div 
                key={product.id}
                onClick={() => navigate(`/product/${product.id}`)}
                className="bg-white p-4 rounded-3xl flex items-center gap-4 shadow-sm hover:shadow-md transition cursor-pointer border border-gray-100 active:scale-[0.98]"
              >
                <div className="w-24 h-24 shrink-0 rounded-2xl overflow-hidden bg-gray-100">
                  <img 
                    src={product.imagen_url || 'https://placehold.co/200?text=Plato'} 
                    alt={product.nombre}
                    className="w-full h-full object-cover"
                    onError={handleImageError}
                  />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-lg mb-1 leading-tight">{product.nombre}</h4>
                  {product.descripcion && (
                    <p className="text-xs text-gray-400 line-clamp-2 mb-2">{product.descripcion}</p>
                  )}
                  <div className="flex justify-between items-center mt-2">
                    <span className="font-bold text-lg text-primary">${product.precio}</span>
                    <button className="bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center shadow-lg shadow-red-100">
                      <i className="fas fa-plus text-xs"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </Layout>
  );
};

export default Menu;
