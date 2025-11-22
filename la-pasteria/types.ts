
export interface UserProfile {
  id: string;
  email: string | null;
  nombre: string | null;
  apellido: string | null;
  telefono: string | null;
  direccion_calle: string | null;
  direccion_numero: string | null;
  direccion_entre_calles: string | null;
  direccion_depto: string | null;
  rol: 'cliente' | 'admin';
  foto_perfil: string | null;
}

export interface Category {
  id: number;
  nombre: string;
}

export interface Product {
  id: number;
  category_id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  disponible: boolean;
  imagen_url: string | null;
  tipo_pasta: 'crudo' | 'cocido' | null;
  created_at?: string;
}

export interface CartItem extends Product {
  cartItemId: string;
  cantidad: number;
  selectedPastaType?: 'crudo' | 'cocido';
  selectedSize?: 'entera' | 'media';
}

export interface Order {
  id: number;
  user_id: string;
  total: number;
  estado: 'pendiente' | 'confirmado' | 'cancelado' | 'entregado';
  tipo_entrega: 'envio' | 'retiro';
  costo_envio: number;
  created_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  cantidad: number;
  precio_unitario: number;
  product?: Product; // Joined for display
}

export interface StoreSettings {
  id: number;
  shipping_cost: number;
}
