
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

const Login: React.FC = () => {
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isRegistering) {
        // Registro
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              nombre,
              apellido,
              telefono,
              direccion_calle: direccion
            }
          }
        });
        
        if (signUpError) throw signUpError;

        // FALLBACK DE SEGURIDAD
        if (data.user) {
            await new Promise(resolve => setTimeout(resolve, 500));

            const { data: existingProfile } = await supabase
                .from('users')
                .select('id')
                .eq('id', data.user.id)
                .single();

            if (!existingProfile) {
                const { error: manualInsertError } = await supabase
                    .from('users')
                    .upsert({
                        id: data.user.id,
                        email: email,
                        nombre: nombre,
                        apellido: apellido,
                        telefono: telefono,
                        direccion_calle: direccion,
                        rol: 'cliente',
                        foto_perfil: 'https://azwqrjeyouepxpqahzrj.supabase.co/storage/v1/object/public/imagenes/Logo.jpg'
                    });
                
                if (manualInsertError) console.error("Manual fallback insert failed:", manualInsertError);
            }
        }

        alert('Cuenta creada con éxito. Ya podés iniciar sesión.');
        setIsRegistering(false);
      } else {
        // Login
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        navigate('/');
      }
    } catch (err: any) {
      console.error(err);
      if (err.message === "Invalid login credentials") {
        setError("Email o contraseña incorrectos. Si no tenés cuenta, registrate primero.");
      } else {
        setError(err.message || 'Ocurrió un error. Verificá tus datos.');
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
      setIsRegistering(!isRegistering);
      setError(null);
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans flex flex-col relative overflow-hidden">
      
      {/* Top Half: Image */}
      <div className="h-[45vh] relative w-full bg-gray-900">
        <img 
          src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80" 
          className="w-full h-full object-cover opacity-60"
          alt="Pizza Header"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black"></div>
        
        {/* LOGO AQUI - ACTUALIZADO CON URL DE SUPABASE */}
        <div className="absolute top-0 left-0 right-0 p-8 flex flex-col items-center justify-center h-full z-10">
            <img 
              src="https://azwqrjeyouepxpqahzrj.supabase.co/storage/v1/object/public/imagenes/Logo.jpg" 
              alt="La Pasteria" 
              className="w-48 md:w-64 object-contain drop-shadow-2xl rounded-full" // Added rounded-full in case it's a square JPG
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement!.innerHTML += '<h1 class="text-4xl font-black text-primary tracking-tight drop-shadow-lg">La Pasteria.</h1>';
              }}
            />
        </div>
      </div>

      {/* Bottom Half: Form */}
      <div className="flex-1 bg-black -mt-10 rounded-t-[2.5rem] relative z-10 px-8 pt-10 pb-8 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] border-t border-white/10">
          <h2 className="text-3xl font-bold mb-2">
            {isRegistering ? 'Creá tu cuenta' : 'Hola de nuevo'}
          </h2>
          <p className="text-gray-400 mb-8 text-sm">
            {isRegistering ? 'Ingresá tus datos para comenzar a pedir.' : 'Ingresá para continuar disfrutando.'}
          </p>

          <form onSubmit={handleAuth} className="space-y-4 max-w-md mx-auto">
            {isRegistering && (
              <div className="grid grid-cols-2 gap-3 animate-fade-in">
                <input
                  type="text"
                  placeholder="Nombre"
                  className="bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-primary focus:outline-none"
                  value={nombre}
                  onChange={e => setNombre(e.target.value)}
                  required
                />
                <input
                  type="text"
                  placeholder="Apellido"
                  className="bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-primary focus:outline-none"
                  value={apellido}
                  onChange={e => setApellido(e.target.value)}
                  required
                />
                <input
                  type="tel"
                  placeholder="Teléfono"
                  className="col-span-2 bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-primary focus:outline-none"
                  value={telefono}
                  onChange={e => setTelefono(e.target.value)}
                  required
                />
                <input
                  type="text"
                  placeholder="Dirección (Calle y altura)"
                  className="col-span-2 bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-primary focus:outline-none"
                  value={direccion}
                  onChange={e => setDireccion(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="space-y-3">
                <input
                type="email"
                placeholder="Email"
                className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-primary focus:outline-none"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                />
                <input
                type="password"
                placeholder="Contraseña"
                className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-primary focus:outline-none"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                />
            </div>

            {error && <p className="text-red-400 text-sm text-center bg-red-900/20 p-2 rounded-lg border border-red-900/30 font-medium">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-red-700 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-red-900/50 mt-4"
            >
              {loading ? 'Procesando...' : (isRegistering ? 'Registrarse' : 'Ingresar')}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button
              onClick={toggleMode}
              className="text-gray-400 text-sm hover:text-white transition"
            >
              {isRegistering ? '¿Ya tenés cuenta? ' : '¿No tenés cuenta? '}
              <span className="text-primary font-bold underline decoration-2 underline-offset-4">
                {isRegistering ? 'Ingresá acá' : 'Registrate gratis'}
              </span>
            </button>
          </div>
      </div>
    </div>
  );
};

export default Login;
