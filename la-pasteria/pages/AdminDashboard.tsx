
import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { supabase } from '../supabaseClient';
import { Product } from '../types';

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'products' | 'stats' | 'settings'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [stats, setStats] = useState({ orders: 0, revenue: 0 });
  const [shippingCost, setShippingCost] = useState<string>('');

  useEffect(() => {
    if (activeTab === 'products') fetchProducts();
    if (activeTab === 'stats') fetchStats();
    if (activeTab === 'settings') fetchSettings();
  }, [activeTab]);

  const fetchProducts = async () => {
    const { data } = await supabase.from('products').select('*').order('id');
    if (data) setProducts(data);
  };

  const fetchStats = async () => {
    const { data: orders } = await supabase.from('orders').select('*');
    if (orders) {
      const totalRev = orders.reduce((acc, curr) => acc + curr.total, 0);
      setStats({ orders: orders.length, revenue: totalRev });
    }
  };

  const fetchSettings = async () => {
    const { data } = await supabase.from('store_settings').select('*').single();
    if (data) setShippingCost(data.shipping_cost.toString());
  };

  const updateShippingCost = async () => {
    const cost = parseFloat(shippingCost);
    if (!isNaN(cost)) {
       // Asumimos ID 1 o el primero que encuentre
       const { data } = await supabase.from('store_settings').select('id').single();
       if(data) {
           await supabase.from('store_settings').update({ shipping_cost: cost }).eq('id', data.id);
           alert('Costo de envío actualizado');
       }
    }
  };

  const toggleAvailability = async (id: number, current: boolean) => {
    await supabase.from('products').update({ disponible: !current }).eq('id', id);
    fetchProducts();
  };

  const updatePrice = async (id: number, newPrice: string) => {
    const price = parseFloat(newPrice);
    if (!isNaN(price)) {
      await supabase.from('products').update({ precio: price }).eq('id', id);
      fetchProducts();
    }
  };

  return (
    <Layout title="Administración">
      <div className="flex gap-2 mb-6 p-1 bg-gray-200 rounded-xl overflow-x-auto">
        <button 
          className={`flex-1 py-2 px-3 rounded-lg font-bold text-sm whitespace-nowrap transition ${activeTab === 'products' ? 'bg-white shadow-sm text-primary' : 'text-gray-500'}`}
          onClick={() => setActiveTab('products')}
        >
          Productos
        </button>
        <button 
          className={`flex-1 py-2 px-3 rounded-lg font-bold text-sm whitespace-nowrap transition ${activeTab === 'stats' ? 'bg-white shadow-sm text-primary' : 'text-gray-500'}`}
          onClick={() => setActiveTab('stats')}
        >
          Estadísticas
        </button>
        <button 
          className={`flex-1 py-2 px-3 rounded-lg font-bold text-sm whitespace-nowrap transition ${activeTab === 'settings' ? 'bg-white shadow-sm text-primary' : 'text-gray-500'}`}
          onClick={() => setActiveTab('settings')}
        >
          Configuración
        </button>
      </div>

      {activeTab === 'products' && (
        <div className="space-y-4">
          {products.map(p => (
            <div key={p.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${p.disponible ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <div>
                    <p className="font-bold text-sm">{p.nombre}</p>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-gray-400">$</span>
                        <input 
                            className="w-20 text-sm bg-gray-50 px-1 rounded border"
                            defaultValue={p.precio}
                            onBlur={(e) => updatePrice(p.id, e.target.value)}
                        />
                    </div>
                </div>
              </div>
              <div className="flex gap-2">
                 <button 
                    onClick={() => toggleAvailability(p.id, p.disponible)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold ${p.disponible ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}
                 >
                    {p.disponible ? 'Deshabilitar' : 'Habilitar'}
                 </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'stats' && (
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-primary text-white p-6 rounded-3xl shadow-lg shadow-red-100">
            <p className="text-white/70 text-sm mb-2">Ingresos Totales</p>
            <p className="text-3xl font-bold">${stats.revenue.toLocaleString()}</p>
          </div>
          <div className="bg-white text-black border border-gray-200 p-6 rounded-3xl shadow-sm">
            <p className="text-gray-400 text-sm mb-2">Pedidos Totales</p>
            <p className="text-3xl font-bold">{stats.orders}</p>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <h3 className="font-bold text-lg text-gray-900 mb-4">Costos de Envío</h3>
              <div className="mb-4">
                  <label className="block text-sm text-gray-500 font-bold mb-2">Precio del Envío ($)</label>
                  <input 
                      type="number" 
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:outline-none"
                      value={shippingCost}
                      onChange={e => setShippingCost(e.target.value)}
                  />
              </div>
              <button 
                  onClick={updateShippingCost}
                  className="w-full bg-primary text-white py-3 rounded-xl font-bold"
              >
                  Guardar Configuración
              </button>
          </div>
      )}
    </Layout>
  );
};

export default AdminDashboard;
