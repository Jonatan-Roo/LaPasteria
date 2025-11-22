
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { supabase } from '../supabaseClient';
import { Category, Product } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';

interface CategoryWithProducts extends Category {
  products: Product[];
}

// Mapeo de imágenes estáticas para categorías para asegurar calidad visual
const CATEGORY_IMAGES: Record<string, string> = {
    'Pizzas': 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=150&q=80',
    'Empanadas': 'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=150&q=80',
    'Pastas': 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=150&q=80',
    'Salsas': 'https://images.unsplash.com/photo-1572449043416-55f4685c9bb7?auto=format&fit=crop&w=150&q=80',
    'Bebidas': 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=150&q=80',
    'Otros': 'https://images.unsplash.com/photo-1529312266912-b33cf6227e24?auto=format&fit=crop&w=150&q=80'
};

const Home: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { itemCount } = useCart();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const { data: cats } = await supabase.from('categories').select('*').order('id');
        const { data: prods } = await supabase.from('products').select('*').eq('disponible', true);
        
        if (cats) setCategories(cats);
        if (prods) setProducts(prods);

      } catch (error) {
        console.error("Error fetching home data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
      e.currentTarget.src = 'https://placehold.co/300?text=La+Pasteria';
  };

  // Helper para filtrar productos por nombre de categoría
  const getProductsByCategory = (catName: string) => {
      const cat = categories.find(c => c.nombre.toLowerCase().includes(catName.toLowerCase()));
      if (!cat) return [];
      return products.filter(p => p.category_id === cat.id);
  };

  const pizzas = getProductsByCategory('Pizzas');
  const empanadas = getProductsByCategory('Empanadas');
  const pastas = getProductsByCategory('Pastas');
  const bebidas = getProductsByCategory('Bebidas');

  const renderCarousel = (title: string, items: Product[]) => {
    if (items.length === 0) return null;
    return (
        <div className="mb-2 animate-fade-in">
            <div className="flex justify-between items-end mb-2 px-5">
                <h3 className="font-bold text-xl text-gray-900">{title}</h3>
                <button 
                    onClick={() => {
                        const catName = title.split(' ')[0]; 
                        const cat = categories.find(c => c.nombre.toLowerCase().includes(catName.toLowerCase()));
                        if(cat) navigate(`/menu/${cat.id}`);
                    }}
                    className="text-primary text-xs font-bold mb-1"
                >
                    Ver todas
                </button>
            </div>
            
            <div className="flex gap-4 overflow-x-auto hide-scrollbar snap-x px-5 pb-4">
                {items.map(product => (
                    <div 
                        key={product.id}
                        onClick={() => navigate(`/product/${product.id}`)}
                        className="min-w-[200px] w-[200px] bg-white rounded-2xl p-3 shadow-sm border border-gray-50 snap-center cursor-pointer active:scale-[0.98] transition-transform flex-shrink-0"
                    >
                        <div className="relative h-32 rounded-xl overflow-hidden mb-3 bg-gray-100">
                            <img 
                                src={product.imagen_url || ''} 
                                className="w-full h-full object-cover"
                                alt={product.nombre}
                                onError={handleImageError}
                            />
                            <div className="absolute bottom-2 right-2 bg-white/90 px-2 py-1 rounded-lg shadow-sm text-xs font-bold">
                                ${product.precio}
                            </div>
                        </div>
                        
                        <div>
                            <h4 className="font-bold text-gray-900 text-base truncate mb-1">{product.nombre}</h4>
                            <p className="text-xs text-gray-400 line-clamp-2 h-8 leading-tight">{product.descripcion || 'Delicioso y fresco'}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
  };

  const promos = [
    {
        title: "¿Noche de Pizza?",
        desc: "Las mejores muzzarellas al estilo italiano.",
        btn: "Ver Pizzas",
        img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80",
        cat: "Pizzas"
    },
    {
        title: "Empanadas",
        desc: "Clásicas, cortadas a cuchillo y horneadas.",
        btn: "Pedir Ahora",
        img: "https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=400&q=80",
        cat: "Empanadas"
    },
    {
        title: "Pastas Caseras",
        desc: "Sorrentinos y ravioles hechos con amor.",
        btn: "Ver Menú",
        img: "https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?auto=format&fit=crop&w=400&q=80",
        cat: "Pastas"
    },
    {
        title: "¿Tenés sed?",
        desc: "Agregá una bebida fría a tu pedido.",
        btn: "Ver Bebidas",
        img: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=400&q=80",
        cat: "Bebidas"
    }
  ];

  return (
    <Layout hideTopNav>
      {/* Header Limpio con Logo */}
      <div className="bg-white px-5 pt-6 pb-4 sticky top-0 z-50 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex justify-between items-center">
        <div className="flex items-center gap-3">
            {/* LOGO PEQUEÑO - ACTUALIZADO CON URL DE SUPABASE */}
            <img 
                src="https://azwqrjeyouepxpqahzrj.supabase.co/storage/v1/object/public/imagenes/Logo.jpg" 
                alt="Logo" 
                className="h-10 w-auto object-contain rounded-full"
                onError={(e) => e.currentTarget.style.display = 'none'}
            />
            <div>
                <p className="text-gray-400 text-[10px] font-medium mb-0 leading-none">Hola,</p>
                <h1 className="text-sm font-bold text-gray-900 truncate max-w-[120px]">{profile?.nombre || 'Invitado'}</h1>
            </div>
        </div>

        <button onClick={() => navigate('/cart')} className="w-10 h-10 bg-gray-50 border border-gray-100 rounded-full flex items-center justify-center shadow-sm text-gray-700 relative active:scale-95 transition">
            <i className="fas fa-shopping-bag text-sm"></i>
            {itemCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">{itemCount}</span>}
        </button>
      </div>

      <div className="pt-6 pb-32 space-y-8">
        
        {/* Promos Carousel */}
        <div className="px-5">
            <div className="flex gap-4 overflow-x-auto hide-scrollbar snap-x pb-2">
                {promos.map((promo, idx) => (
                    <div key={idx} className="min-w-[300px] w-[300px] snap-center bg-gray-900 rounded-3xl p-6 relative overflow-hidden shadow-lg flex-shrink-0">
                        <div className="relative z-10 flex flex-col h-full justify-center items-start">
                            <h2 className="text-white font-bold text-xl mb-1">{promo.title}</h2>
                            <p className="text-gray-300 text-xs mb-4 w-2/3 leading-relaxed">{promo.desc}</p>
                            <button 
                                onClick={() => {
                                    const cat = categories.find(c => c.nombre.includes(promo.cat));
                                    if(cat) navigate(`/menu/${cat.id}`);
                                }}
                                className="bg-white text-black px-5 py-2.5 rounded-full text-xs font-bold hover:bg-gray-100 transition active:scale-95"
                            >
                                {promo.btn}
                            </button>
                        </div>
                        <img 
                            src={promo.img}
                            className="absolute right-0 top-0 h-full w-3/5 object-cover opacity-60 mask-image-linear-gradient"
                            style={{maskImage: 'linear-gradient(to right, transparent, black)'}}
                            alt={promo.title}
                        />
                    </div>
                ))}
            </div>
        </div>

        {/* Categories Horizontal Scroll */}
        <div className="px-5">
            <div className="flex justify-between items-end mb-2">
                <h3 className="font-bold text-lg text-gray-900">Categorías</h3>
            </div>
            <div className="flex gap-3 overflow-x-auto hide-scrollbar snap-x py-1">
                {categories.map(cat => (
                    <button 
                        key={cat.id}
                        onClick={() => navigate(`/menu/${cat.id}`)}
                        className="flex flex-col items-center gap-2 min-w-[70px] snap-start group"
                    >
                        <div className="w-16 h-16 rounded-2xl bg-white border border-gray-100 overflow-hidden p-1 shadow-sm group-active:scale-95 transition relative">
                             <img 
                                src={CATEGORY_IMAGES[cat.nombre] || `https://placehold.co/150?text=${cat.nombre[0]}`} 
                                className="w-full h-full object-cover rounded-xl" 
                                alt={cat.nombre}
                                onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = 'https://placehold.co/150?text=' + cat.nombre[0];
                                }} 
                            />
                        </div>
                        <span className="text-xs font-bold text-gray-600 truncate max-w-full group-hover:text-primary transition">{cat.nombre}</span>
                    </button>
                ))}
            </div>
        </div>

        {/* Carruseles Específicos */}
        <div className="space-y-6">
            {renderCarousel('Pizzas 🍕', pizzas)}
            {renderCarousel('Empanadas 🥟', empanadas)}
            {renderCarousel('Pastas 🍝', pastas)}
            {renderCarousel('Bebidas 🥤', bebidas)}
        </div>

      </div>
    </Layout>
  );
};

export default Home;
