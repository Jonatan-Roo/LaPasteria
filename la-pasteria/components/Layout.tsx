
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  showBack?: boolean;
  hideTopNav?: boolean; // New prop to hide default nav for custom Home header
  hideBottomNav?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, title, showBack = false, hideTopNav = false, hideBottomNav = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAdmin } = useAuth();
  const { itemCount } = useCart();
  const [scrolled, setScrolled] = useState(false);

  const isHome = location.pathname === '/';
  const isProfile = location.pathname === '/profile';
  const isCart = location.pathname === '/cart';
  const isAdminPage = location.pathname.startsWith('/admin');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#F9FAFB] font-sans text-gray-900 selection:bg-primary/20">
      
      {/* Top Navigation (Standard) */}
      {!hideTopNav && (
        <nav className={`fixed top-0 left-0 right-0 z-50 px-5 py-4 flex items-center justify-between transition-all duration-200 ${scrolled ? 'bg-white/90 backdrop-blur-md shadow-sm' : 'bg-[#F9FAFB]'}`}>
          <div className="flex items-center gap-4">
            {showBack && (
              <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white shadow-sm border border-gray-100 rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-50 active:scale-95 transition">
                <i className="fas fa-arrow-left text-sm"></i>
              </button>
            )}
            {title && (
              <h1 className="text-xl font-bold tracking-tight text-gray-900">
                {title}
              </h1>
            )}
          </div>
          
          {!isAdminPage && (
             <button 
               onClick={() => navigate('/cart')} 
               className="relative w-10 h-10 bg-white shadow-sm border border-gray-100 rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-50 active:scale-95 transition"
             >
               <i className="fas fa-shopping-bag text-sm"></i>
               {itemCount > 0 && (
                 <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                   {itemCount}
                 </span>
               )}
             </button>
          )}
        </nav>
      )}

      {/* Main Content - Added dynamic top padding logic */}
      <main className={`max-w-md mx-auto md:max-w-2xl lg:max-w-4xl animate-fade-in min-h-screen flex flex-col ${!hideTopNav ? 'pt-24' : ''} ${!hideBottomNav ? 'pb-32' : 'pb-6'}`}>
        {children}
      </main>

      {/* Bottom Navigation (Standard Tab Bar like Reference) */}
      {!hideBottomNav && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 py-3 px-10 z-50 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
          <div className="max-w-md mx-auto flex justify-between items-center">
            <button 
              onClick={() => navigate('/')} 
              className={`flex flex-col items-center gap-1 transition ${isHome ? 'text-primary' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <i className={`text-xl ${isHome ? 'fas fa-home' : 'fas fa-home'}`}></i>
              <span className="text-[10px] font-medium">Inicio</span>
            </button>

            <button 
              onClick={() => navigate('/cart')} 
              className={`flex flex-col items-center gap-1 transition ${isCart ? 'text-primary' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <div className="relative">
                <i className="fas fa-shopping-basket text-xl"></i>
                {itemCount > 0 && <div className="absolute -top-1 -right-2 w-4 h-4 bg-primary text-white text-[9px] flex items-center justify-center rounded-full border border-white">{itemCount}</div>}
              </div>
              <span className="text-[10px] font-medium">Pedidos</span>
            </button>

            <button 
              onClick={() => navigate('/profile')} 
              className={`flex flex-col items-center gap-1 transition ${isProfile ? 'text-primary' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <i className="fas fa-user text-xl"></i>
              <span className="text-[10px] font-medium">Perfil</span>
            </button>

            {isAdmin && (
              <button 
                onClick={() => navigate('/admin')} 
                className={`flex flex-col items-center gap-1 transition ${isAdminPage ? 'text-primary' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <i className="fas fa-cog text-xl"></i>
                <span className="text-[10px] font-medium">Admin</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Layout;
