
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { supabase } from '../supabaseClient';
import { Product } from '../types';
import { useCart } from '../contexts/CartContext';
import { useFavorites } from '../contexts/FavoritesContext';

const ProductDetail: React.FC = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [pastaType, setPastaType] = useState<'crudo' | 'cocido' | undefined>(undefined);
  const [size, setSize] = useState<'entera' | 'media'>('entera');
  const [isPizza, setIsPizza] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!productId) return;
      
      // Fetch product with category to check if it is a Pizza
      const { data, error } = await supabase
        .from('products')
        .select('*, categories(nombre)')
        .eq('id', productId)
        .single();

      if (data) {
        setProduct(data);
        if (data.tipo_pasta) setPastaType('cocido');
        
        // Check if category is Pizza
        const categoryName = (data as any).categories?.nombre;
        if (categoryName && categoryName.toLowerCase().includes('pizza')) {
            setIsPizza(true);
        }
      }
      setLoading(false);
    };
    fetchProduct();
  }, [productId]);

  const handleAddToCart = () => {
    if (product) {
      // Pass the size only if it's a pizza, otherwise undefined
      addToCart(product, quantity, pastaType, isPizza ? size : undefined);
      navigate(-1);
    }
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = 'https://placehold.co/600?text=Sin+Imagen';
  };

  if (loading) return <div className="flex justify-center items-center h-screen bg-white"><i className="fas fa-spinner fa-spin text-gray-300 text-2xl"></i></div>;
  if (!product) return <div className="p-10 text-center">Producto no encontrado</div>;

  // Calculate display price based on selection
  const currentUnitPrice = isPizza && size === 'media' ? product.precio / 2 : product.precio;
  const totalPrice = currentUnitPrice * quantity;

  const isFav = isFavorite(product.id);

  return (
    <Layout hideTopNav hideBottomNav>
      <div className="bg-white min-h-screen flex flex-col relative">
        
        {/* Header Icons Overlay */}
        <div className="absolute top-0 left-0 right-0 p-5 flex justify-between z-20">
            <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center shadow-sm text-gray-800">
                <i className="fas fa-arrow-left text-sm"></i>
            </button>
            <button 
                onClick={() => toggleFavorite(product)}
                className={`w-10 h-10 backdrop-blur rounded-full flex items-center justify-center shadow-sm transition-colors ${isFav ? 'bg-red-50 text-primary' : 'bg-white/90 text-gray-800'}`}
            >
                <i className={`${isFav ? 'fas' : 'far'} fa-heart text-sm`}></i>
            </button>
        </div>

        {/* Top Image Area */}
        <div className="h-[45vh] w-full bg-gray-100 relative">
            <img 
                src={product.imagen_url || ''} 
                className="w-full h-full object-cover" 
                alt={product.nombre}
                onError={handleImageError}
            />
            <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent"></div>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white -mt-6 rounded-t-[2rem] px-6 relative z-10 pb-8 flex flex-col">
            <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mt-3 mb-6"></div>

            <div className="flex justify-between items-start mb-2">
                <h2 className="text-2xl font-bold text-gray-900 leading-tight max-w-[70%]">{product.nombre}</h2>
                <div className="flex items-center gap-3 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
                     <button 
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-black font-bold"
                     >-</button>
                     <span className="font-bold text-gray-900 text-lg w-4 text-center">{quantity}</span>
                     <button 
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-6 h-6 flex items-center justify-center bg-primary text-white rounded-full shadow-sm text-xs"
                     ><i className="fas fa-plus"></i></button>
                </div>
            </div>

            <p className="text-gray-400 text-sm mb-6">La Pasteria Special</p>

            <div className="mb-6">
                <h3 className="font-bold text-gray-900 text-sm mb-2">Descripción</h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                    {product.descripcion || "Una deliciosa combinación de ingredientes frescos y de primera calidad."}
                </p>
            </div>

            {/* Pizza Size Selector */}
            {isPizza && (
                <div className="mb-8 animate-fade-in">
                   <h3 className="font-bold text-gray-900 text-sm mb-3">Tamaño</h3>
                   <div className="flex gap-3 bg-gray-50 p-1 rounded-xl">
                       <button 
                            onClick={() => setSize('entera')}
                            className={`flex-1 py-3 rounded-lg text-sm font-bold transition flex flex-col items-center justify-center gap-1 ${
                                size === 'entera' 
                                ? 'bg-white text-primary shadow-sm' 
                                : 'text-gray-400 hover:text-gray-600'
                            }`}
                       >
                           <span>Entera</span>
                           <span className="text-[10px] font-normal text-gray-400">${product.precio}</span>
                       </button>
                       <button 
                            onClick={() => setSize('media')}
                            className={`flex-1 py-3 rounded-lg text-sm font-bold transition flex flex-col items-center justify-center gap-1 ${
                                size === 'media' 
                                ? 'bg-white text-primary shadow-sm' 
                                : 'text-gray-400 hover:text-gray-600'
                            }`}
                       >
                           <span>Media</span>
                           <span className="text-[10px] font-normal text-gray-400">${product.precio / 2}</span>
                       </button>
                   </div>
                </div>
            )}

            {/* Pasta Type Selector */}
            {product.tipo_pasta && (
                <div className="mb-8">
                   <h3 className="font-bold text-gray-900 text-sm mb-3">Tipo de Preparación</h3>
                   <div className="flex gap-3">
                       {(['cocido', 'crudo'] as const).map(type => (
                           <button 
                                key={type}
                                onClick={() => setPastaType(type)}
                                className={`flex-1 py-3 rounded-xl border text-sm font-bold capitalize transition ${
                                    pastaType === type 
                                    ? 'border-primary bg-red-50 text-primary' 
                                    : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                                }`}
                           >
                               {type}
                           </button>
                       ))}
                   </div>
                </div>
            )}

            <div className="mt-auto pt-4 border-t border-gray-50">
                <div className="flex justify-between items-center mb-4">
                     <div>
                         <p className="text-gray-400 text-xs font-medium mb-1">Total</p>
                         <p className="text-2xl font-bold text-primary">${totalPrice}</p>
                     </div>
                     <button 
                        onClick={handleAddToCart}
                        className="bg-primary text-white px-10 py-4 rounded-2xl font-bold shadow-xl shadow-red-100 active:scale-95 transition-transform flex items-center gap-2"
                     >
                        Agregar al Carrito
                     </button>
                </div>
            </div>

        </div>
      </div>
    </Layout>
  );
};

export default ProductDetail;
