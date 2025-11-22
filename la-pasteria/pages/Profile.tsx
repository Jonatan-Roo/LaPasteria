
import React, { useEffect, useState, useRef } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../supabaseClient';
import { Order, OrderItem } from '../types';
import { useNavigate } from 'react-router-dom';

const Profile: React.FC = () => {
  const { profile, signOut, session, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<(Order & { order_items: OrderItem[] })[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [editing, setEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Estado local para el formulario
  const [formData, setFormData] = useState({
    telefono: '',
    direccion_calle: '',
    direccion_numero: '',
    direccion_depto: '',
    direccion_entre_calles: ''
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        telefono: profile.telefono || '',
        direccion_calle: profile.direccion_calle || '',
        direccion_numero: profile.direccion_numero || '',
        direccion_depto: profile.direccion_depto || '',
        direccion_entre_calles: profile.direccion_entre_calles || ''
      });
      fetchOrders();
    }
  }, [profile]);

  const fetchOrders = async () => {
    setLoadingOrders(true);
    const { data } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (
          *,
          product:products(nombre)
        )
      `)
      .eq('user_id', session?.user.id)
      .order('created_at', { ascending: false });
    
    if (data) setOrders(data as any);
    setLoadingOrders(false);
  };

  const handleUpdateProfile = async () => {
    if (!session?.user.id) return;
    
    const { error } = await supabase
      .from('users')
      .update({
        telefono: formData.telefono,
        direccion_calle: formData.direccion_calle,
        direccion_numero: formData.direccion_numero,
        direccion_depto: formData.direccion_depto,
        direccion_entre_calles: formData.direccion_entre_calles
      })
      .eq('id', session.user.id);
    
    if (!error) {
      setEditing(false);
      await refreshProfile(); // Actualiza sin recargar la página
    } else {
        console.error(error);
        alert('Error al actualizar perfil. Verificá tu conexión.');
    }
  };

  const handleAvatarClick = () => {
      if (fileInputRef.current) {
          fileInputRef.current.click();
      }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      if (!event.target.files || event.target.files.length === 0) {
        return; // No se seleccionó archivo
      }

      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      // Nombre de archivo único para evitar cacheo
      const fileName = `${session?.user.id}-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      // 1. Subir al Bucket 'avatars'
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false
        });

      if (uploadError) {
        throw uploadError;
      }

      // 2. Obtener URL Pública
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      // 3. Guardar URL en tabla users
      const { error: updateError } = await supabase
        .from('users')
        .update({ foto_perfil: publicUrl })
        .eq('id', session?.user.id);

      if (updateError) {
        throw updateError;
      }

      // Recargar datos del perfil sin recargar la página
      await refreshProfile();

    } catch (error: any) {
      console.error(error);
      alert('Error subiendo imagen: ' + (error.message || 'Intentá de nuevo.'));
    } finally {
      setUploading(false);
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <Layout title="Mi Perfil">
      <div className="px-5 pb-10 space-y-8">
        {/* Tarjeta de Usuario */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 text-center relative animate-fade-in">
          
          {/* Subida de Avatar */}
          <div className="relative mx-auto w-28 h-28 mb-4">
            <div 
                onClick={handleAvatarClick}
                className="w-28 h-28 bg-gray-50 rounded-full flex items-center justify-center text-5xl border-4 border-white shadow-md overflow-hidden cursor-pointer relative"
            >
                {profile?.foto_perfil ? (
                    <img src={profile.foto_perfil} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                    <span>🐼</span>
                )}
            </div>

            {/* Botón de Cámara Flotante (Siempre visible en móvil) */}
            <button 
                onClick={handleAvatarClick}
                className="absolute bottom-0 right-0 bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center border-2 border-white shadow-sm active:scale-90 transition-transform z-10"
            >
                <i className="fas fa-camera text-xs"></i>
            </button>

            {/* Loader de subida */}
            {uploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-full z-20">
                    <i className="fas fa-spinner fa-spin text-primary"></i>
                </div>
            )}
            
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                className="hidden" 
                accept="image/jpeg, image/png, image/webp"
            />
          </div>

          <h2 className="text-2xl font-bold text-gray-900">{profile?.nombre || 'Usuario'} {profile?.apellido}</h2>
          <p className="text-gray-400 text-sm mb-6">{session?.user.email}</p>
          
          {/* Botones Rápidos */}
          <div className="grid grid-cols-2 gap-3 mb-6">
             <button 
                onClick={() => navigate('/favorites')} 
                className="bg-red-50 text-primary py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-red-100 transition"
             >
                 <i className="far fa-heart"></i> Favoritos
             </button>
             <button 
                onClick={signOut}
                className="bg-gray-50 text-gray-600 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-gray-100 transition"
             >
                 <i className="fas fa-sign-out-alt"></i> Salir
             </button>
          </div>

          <div className="border-t border-dashed border-gray-100 my-6"></div>

          {editing ? (
             <div className="text-left space-y-4 animate-fade-in">
                <div className="flex justify-between items-center">
                    <h3 className="font-bold text-base text-gray-900">Editar Datos de Envío</h3>
                    <button onClick={() => setEditing(false)} className="text-gray-400 hover:text-gray-600"><i className="fas fa-times"></i></button>
                </div>
                
                <div>
                    <label className="text-xs font-bold text-gray-500 ml-1 uppercase tracking-wide">Teléfono</label>
                    <input 
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:outline-none text-sm transition-colors" 
                        placeholder="Ej: 11 1234 5678" 
                        value={formData.telefono} 
                        onChange={e => setFormData({...formData, telefono: e.target.value})}
                    />
                </div>

                <div className="flex gap-3">
                    <div className="flex-[2]">
                        <label className="text-xs font-bold text-gray-500 ml-1 uppercase tracking-wide">Calle</label>
                        <input 
                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:outline-none text-sm transition-colors" 
                            placeholder="Calle" 
                            value={formData.direccion_calle} 
                            onChange={e => setFormData({...formData, direccion_calle: e.target.value})}
                        />
                    </div>
                    <div className="flex-1">
                        <label className="text-xs font-bold text-gray-500 ml-1 uppercase tracking-wide">Altura</label>
                        <input 
                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:outline-none text-sm transition-colors" 
                            placeholder="123" 
                            value={formData.direccion_numero} 
                            onChange={e => setFormData({...formData, direccion_numero: e.target.value})}
                        />
                    </div>
                </div>

                <div>
                    <label className="text-xs font-bold text-gray-500 ml-1 uppercase tracking-wide">Piso / Depto</label>
                    <input 
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:outline-none text-sm transition-colors" 
                        placeholder="Ej: 4B (Opcional)" 
                        value={formData.direccion_depto} 
                        onChange={e => setFormData({...formData, direccion_depto: e.target.value})}
                    />
                </div>

                <div>
                    <label className="text-xs font-bold text-gray-500 ml-1 uppercase tracking-wide">Entre Calles</label>
                    <input 
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:outline-none text-sm transition-colors" 
                        placeholder="Ej: Av. Santa Fe y Callao" 
                        value={formData.direccion_entre_calles} 
                        onChange={e => setFormData({...formData, direccion_entre_calles: e.target.value})}
                    />
                </div>

                <div className="pt-2">
                  <button 
                    onClick={handleUpdateProfile} 
                    className="w-full bg-primary text-white px-4 py-3.5 rounded-xl text-sm font-bold shadow-lg shadow-red-100 hover:brightness-110 active:scale-[0.98] transition-all"
                  >
                    Guardar Cambios
                  </button>
                </div>
             </div>
          ) : (
            <div className="text-left bg-gray-50 p-5 rounded-2xl border border-gray-100 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-3">
                   <button onClick={() => setEditing(true)} className="bg-white p-2 rounded-lg shadow-sm text-primary text-xs font-bold hover:bg-gray-50 transition">
                       <i className="fas fa-pencil-alt mr-1"></i> Editar
                   </button>
               </div>
               
               <h3 className="font-bold text-sm text-gray-900 mb-4 flex items-center gap-2">
                   <i className="fas fa-map-marker-alt text-primary"></i> Datos de Envío
               </h3>
               
               <div className="space-y-3 text-sm">
                    <div>
                        <p className="text-xs text-gray-400 font-bold uppercase">Dirección</p>
                        <p className="font-medium text-gray-900 text-base">
                            {profile?.direccion_calle ? (
                                <>
                                    {profile.direccion_calle} {profile.direccion_numero}
                                    {profile.direccion_depto && <span className="text-gray-500"> ({profile.direccion_depto})</span>}
                                </>
                            ) : (
                                <span className="text-gray-400 italic">Sin definir</span>
                            )}
                        </p>
                    </div>

                    {profile?.direccion_entre_calles && (
                        <div>
                            <p className="text-xs text-gray-400 font-bold uppercase">Entre Calles</p>
                            <p className="text-gray-700">{profile.direccion_entre_calles}</p>
                        </div>
                    )}

                    <div>
                        <p className="text-xs text-gray-400 font-bold uppercase">Teléfono</p>
                        <p className="text-gray-700 font-medium">{profile?.telefono || <span className="text-gray-400 italic">Sin definir</span>}</p>
                    </div>
               </div>
            </div>
          )}
        </div>

        {/* Historial de Pedidos */}
        <div>
          <h3 className="font-bold text-xl mb-4 text-gray-900 px-1">Historial de Pedidos</h3>
          {loadingOrders ? (
              <div className="flex justify-center py-10"><i className="fas fa-spinner fa-spin text-primary text-2xl"></i></div>
          ) : (
            <div className="space-y-4 pb-10">
              {orders.length === 0 && (
                  <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-gray-200">
                      <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-300">
                          <i className="fas fa-receipt text-2xl"></i>
                      </div>
                      <p className="text-gray-400 text-sm font-medium">No hiciste pedidos aún.</p>
                      <button onClick={() => navigate('/')} className="mt-3 text-primary text-xs font-bold hover:underline">Ir al Menú</button>
                  </div>
              )}
              {orders.map(order => (
                <div key={order.id} className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                  <div className="flex justify-between mb-3 items-start">
                    <div>
                        <span className="block font-bold text-gray-900 text-lg">Pedido #{order.id}</span>
                        <div className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                            <i className="far fa-calendar"></i>
                            {new Date(order.created_at).toLocaleDateString()}
                            <span className="mx-1">•</span>
                            <i className="far fa-clock"></i>
                            {new Date(order.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                    </div>
                    <span className={`px-3 py-1.5 rounded-xl text-[10px] font-bold tracking-wide uppercase shadow-sm ${
                      order.estado === 'entregado' ? 'bg-green-100 text-green-700' : 
                      order.estado === 'cancelado' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {order.estado}
                    </span>
                  </div>
                  
                  <div className="bg-gray-50 rounded-2xl p-4 mb-4 group-hover:bg-gray-100/80 transition-colors">
                    {order.order_items.map(item => (
                      <div key={item.id} className="flex justify-between text-sm text-gray-700 mb-1.5 last:mb-0">
                        <span className="font-medium text-gray-900">{item.cantidad}x</span>
                        <span className="flex-1 mx-2 text-gray-600 truncate">{(item.product as any)?.nombre}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex justify-between items-center pt-1 border-t border-gray-50 mt-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total</span>
                    <span className="font-extrabold text-xl text-primary">${order.total}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Profile;
