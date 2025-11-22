
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../supabaseClient';

const Cart: React.FC = () => {
  const { items, removeFromCart, updateQuantity, total: itemsTotal, clearCart } = useCart();
  const { session, profile } = useAuth();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<'envio' | 'retiro'>('envio');
  const [shippingCost, setShippingCost] = useState(0);
  const [loadingConfig, setLoadingConfig] = useState(true);

  // Fetch shipping cost configuration
  useEffect(() => {
      const fetchConfig = async () => {
          const { data } = await supabase.from('store_settings').select('shipping_cost').single();
          if (data) {
              setShippingCost(data.shipping_cost);
          }
          setLoadingConfig(false);
      };
      fetchConfig();
  }, []);

  // Calculate final total
  const finalShippingCost = deliveryMethod === 'envio' ? shippingCost : 0;
  const finalTotal = itemsTotal + finalShippingCost;

  const handleCheckout = async () => {
    if (!session) {
      alert('Por favor iniciá sesión para completar el pedido');
      return;
    }

    // Validación de dirección si es envío
    if (deliveryMethod === 'envio') {
        if (!profile?.direccion_calle || !profile?.direccion_numero || !profile?.telefono) {
            alert("Por favor completá tus datos de envío y teléfono en tu perfil antes de confirmar.");
            navigate('/profile');
            return;
        }
    }

    setProcessing(true);
    try {
      // 1. Create Order with delivery type AND current shipping cost
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: session.user.id,
          total: finalTotal,
          estado: 'pendiente',
          tipo_entrega: deliveryMethod,
          costo_envio: finalShippingCost
        })
        .select()
        .single();

      if (orderError || !order) throw orderError;

      // 2. Create Order Items
      const orderItemsData = items.map(item => ({
        order_id: order.id,
        product_id: item.id,
        cantidad: item.cantidad,
        precio_unitario: item.precio
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItemsData);

      if (itemsError) throw itemsError;

      // 3. Success
      clearCart();
      alert('¡Pedido realizado con éxito!');
      navigate('/profile'); // Redirect to profile to see orders
    } catch (error: any) {
      console.error(error);
      alert('Error procesando el pedido: ' + error.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = 'https://placehold.co/100?text=IMG';
  };

  if (items.length === 0) {
    return (
      <Layout title="Mi Pedido">
        <div className="flex flex-col items-center justify-center h-[60vh] text-gray-400 select-none">
          <i className="fas fa-shopping-basket text-6xl mb-4 opacity-20"></i>
          <p className="text-lg font-medium">Tu pedido está vacío</p>
          <button onClick={() => navigate('/')} className="mt-6 text-primary font-bold underline">
            Ver el Menú
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Mi Pedido" showBack>
      {/* Container with horizontal padding */}
      <div className="space-y-6 px-5 select-none pb-10">
        
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.cartItemId} className="flex gap-4 bg-white p-4 rounded-3xl shadow-sm border border-gray-100 items-center">
              {/* Image */}
              <div className="w-20 h-20 shrink-0 bg-gray-50 rounded-2xl overflow-hidden">
                  <img 
                    src={item.imagen_url || 'https://placehold.co/100?text=IMG'} 
                    className="w-full h-full object-cover" 
                    alt={item.nombre}
                    onError={handleImageError}
                  />
              </div>

              {/* Details */}
              <div className="flex-1 flex flex-col justify-between h-20 py-1">
                <div>
                    <h4 className="font-bold text-gray-900 text-sm leading-tight line-clamp-1">{item.nombre}</h4>
                    <div className="flex flex-wrap gap-1">
                        {item.selectedPastaType && (
                            <span className="inline-block mt-1 text-[10px] font-bold bg-red-50 text-primary px-2 py-0.5 rounded-md capitalize">
                                {item.selectedPastaType}
                            </span>
                        )}
                        {item.selectedSize && (
                            <span className="inline-block mt-1 text-[10px] font-bold bg-yellow-50 text-yellow-700 px-2 py-0.5 rounded-md capitalize">
                                {item.selectedSize}
                            </span>
                        )}
                    </div>
                    <p className="font-bold text-primary text-lg mt-1">${item.precio * item.cantidad}</p>
                </div>
              </div>

              {/* Controls */}
              <div className="flex flex-col items-end gap-2">
                  {/* Quantity */}
                  <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-1 py-1 border border-gray-100">
                      <button 
                          onClick={() => updateQuantity(item.cartItemId, -1)}
                          className="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-black font-bold active:scale-90 bg-white rounded-lg shadow-sm"
                      >-</button>
                      <span className="font-bold text-sm w-4 text-center">{item.cantidad}</span>
                      <button 
                          onClick={() => updateQuantity(item.cartItemId, 1)}
                          className="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-black font-bold active:scale-90 bg-white rounded-lg shadow-sm"
                      >+</button>
                  </div>
                  
                  {/* Delete Button - Visible Red Icon */}
                  <button 
                    onClick={() => removeFromCart(item.cartItemId)}
                    className="text-xs font-bold text-red-500 bg-red-50 px-3 py-1.5 rounded-lg hover:bg-red-100 transition flex items-center gap-1"
                  >
                    <i className="fas fa-trash-alt"></i>
                    Eliminar
                  </button>
              </div>
            </div>
          ))}
        </div>

        {/* Delivery Method Selector */}
        <div className="bg-white p-2 rounded-2xl border border-gray-100 shadow-sm flex relative overflow-hidden">
            <div 
                className={`absolute top-1 bottom-1 w-[48%] bg-primary rounded-xl transition-all duration-300 ease-out ${deliveryMethod === 'envio' ? 'left-1' : 'left-[51%]'}`}
            ></div>
            <button 
                onClick={() => setDeliveryMethod('envio')}
                className={`flex-1 py-3 rounded-xl text-sm font-bold relative z-10 transition-colors ${deliveryMethod === 'envio' ? 'text-white' : 'text-gray-500 hover:bg-gray-50'}`}
            >
                <i className="fas fa-motorcycle mr-2"></i>
                Envío
            </button>
            <button 
                onClick={() => setDeliveryMethod('retiro')}
                className={`flex-1 py-3 rounded-xl text-sm font-bold relative z-10 transition-colors ${deliveryMethod === 'retiro' ? 'text-white' : 'text-gray-500 hover:bg-gray-50'}`}
            >
                <i className="fas fa-store mr-2"></i>
                Retiro
            </button>
        </div>

        {/* Conditional Address Info */}
        {deliveryMethod === 'envio' ? (
            <div className="bg-gray-50 p-5 rounded-3xl border border-gray-200/60 animate-fade-in">
                <div className="flex justify-between items-center mb-3">
                    <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                        <i className="fas fa-map-marker-alt text-primary"></i>
                        Datos de Envío
                    </h3>
                    <button 
                        onClick={() => navigate('/profile')} 
                        className="text-primary text-xs font-bold bg-white px-3 py-1.5 rounded-lg shadow-sm border border-gray-100 active:scale-95 transition"
                    >
                        Editar Datos
                    </button>
                </div>
                
                <div className="space-y-1 pl-1">
                    {profile?.direccion_calle ? (
                        <>
                            <p className="text-sm text-gray-800 font-medium">{profile.direccion_calle} {profile.direccion_numero}</p>
                            {profile.direccion_depto && <p className="text-xs text-gray-500">Piso/Depto: {profile.direccion_depto}</p>}
                            {profile.direccion_entre_calles && <p className="text-xs text-gray-500">Entre: {profile.direccion_entre_calles}</p>}
                            <p className="text-xs text-gray-500 mt-1">Tel: {profile.telefono}</p>
                        </>
                    ) : (
                        <div className="text-center py-2">
                             <p className="text-sm text-red-500 font-medium mb-1">Faltan datos de envío</p>
                             <p className="text-xs text-gray-400">Por favor completá tu dirección para continuar.</p>
                        </div>
                    )}
                </div>
            </div>
        ) : (
            <div className="bg-gray-50 p-5 rounded-3xl border border-gray-200/60 animate-fade-in">
                 <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2 mb-2">
                    <i className="fas fa-store text-primary"></i>
                    Retirás por el Local
                </h3>
                <p className="text-sm text-gray-600 ml-6 font-medium">La croze 19 y 20</p>
                <p className="text-xs text-gray-400 ml-6 mt-1">Te avisaremos cuando esté listo.</p>
            </div>
        )}

        {/* Summary Card */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="font-bold mb-4 text-gray-900">Resumen</h3>
          <div className="flex justify-between mb-2 text-sm text-gray-500">
            <span>Subtotal</span>
            <span>${itemsTotal}</span>
          </div>
          <div className="flex justify-between mb-4 text-sm text-gray-500">
            <span>Entrega</span>
            <span className={deliveryMethod === 'envio' && shippingCost > 0 ? 'text-gray-900' : 'text-green-600 font-medium'}>
                {deliveryMethod === 'envio' 
                    ? (shippingCost > 0 ? `$${shippingCost}` : 'Envío Gratis') 
                    : 'Retiro Gratis'
                }
            </span>
          </div>
          <div className="border-t border-dashed border-gray-100 my-4"></div>
          <div className="flex justify-between text-xl font-bold text-gray-900">
            <span>Total</span>
            <span>${finalTotal}</span>
          </div>
        </div>

        {/* Checkout Button */}
        <button
          onClick={handleCheckout}
          disabled={processing || loadingConfig}
          className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg shadow-xl shadow-red-100 disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98] transition-all"
        >
          {processing ? 'Procesando...' : 'Confirmar Pedido'}
        </button>
      </div>
    </Layout>
  );
};

export default Cart;
