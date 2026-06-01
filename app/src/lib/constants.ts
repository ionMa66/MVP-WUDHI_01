import type { Category, Product, Activity } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export const CATEGORIES: Category[] = [
  { id: '1', name: 'Electrónica', slug: 'electronica', icon: 'Smartphone' },
  { id: '2', name: 'Moda', slug: 'moda', icon: 'Shirt' },
  { id: '3', name: 'Hogar', slug: 'hogar', icon: 'Home' },
  { id: '4', name: 'Deportes', slug: 'deportes', icon: 'Dumbbell' },
  { id: '5', name: 'Belleza', slug: 'belleza', icon: 'Sparkles' },
  { id: '6', name: 'Alimentos', slug: 'alimentos', icon: 'Apple' },
  { id: '7', name: 'Libros', slug: 'libros', icon: 'BookOpen' },
  { id: '8', name: 'Juguetes', slug: 'juguetes', icon: 'Gamepad2' },
];

export const CATEGORY_COLORS: Record<string, string> = {
  electronica: 'bg-blue-50 text-blue-700 border-blue-200',
  moda: 'bg-pink-50 text-pink-700 border-pink-200',
  hogar: 'bg-amber-50 text-amber-700 border-amber-200',
  deportes: 'bg-green-50 text-green-700 border-green-200',
  belleza: 'bg-purple-50 text-purple-700 border-purple-200',
  alimentos: 'bg-orange-50 text-orange-700 border-orange-200',
  libros: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  juguetes: 'bg-rose-50 text-rose-700 border-rose-200',
};

export const getCategoryColor = (slug: string): string => {
  return CATEGORY_COLORS[slug] || 'bg-gray-50 text-gray-700 border-gray-200';
};

const now = new Date().toISOString();

export const DEMO_PRODUCTS: Product[] = [
  {
    id: uuidv4(),
    name: 'iPhone 14 Pro',
    description: 'El iPhone 14 Pro reinventa la experiencia móvil con la pantalla Dynamic Island, el sistema de cámaras profesional de 48 MP y el chip A16 Bionic. Diseño de acero inoxidable con acabado mate y cerámica shield en la parte frontal.',
    price: 999,
    category: 'electronica',
    stock: 5,
    image: '',
    sellerId: 'demo-seller',
    sellerName: 'Tienda Demo',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    name: 'Camiseta Oversize',
    description: 'Camiseta oversize de algodón orgánico 100%, corte relajado y moderno. Disponible en múltiples colores. Perfecta para un look casual y cómodo. Tela suave y transpirable.',
    price: 29,
    category: 'moda',
    stock: 12,
    image: '',
    sellerId: 'demo-seller',
    sellerName: 'Tienda Demo',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    name: 'Lámpara Minimalista',
    description: 'Lámpara de mesa con diseño escandinavo minimalista. Base de madera natural con pantalla de lino beige. Luz cálida regulable, perfecta para crear ambiente en cualquier espacio.',
    price: 45,
    category: 'hogar',
    stock: 8,
    image: '',
    sellerId: 'demo-seller',
    sellerName: 'Tienda Demo',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    name: 'Mancuernas 10kg',
    description: 'Par de mancuernas hexagonales de 10kg cada una con recubrimiento de neopreno antideslizante. Mango ergonómico cromado. Ideales para entrenamiento en casa.',
    price: 35,
    category: 'deportes',
    stock: 3,
    image: '',
    sellerId: 'demo-seller',
    sellerName: 'Tienda Demo',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    name: 'Serum Facial',
    description: 'Serum facial con ácido hialurónico y vitamina C. Hidratación profunda, luminosidad instantánea y reducción de líneas finas. Fórmula vegana y cruelty-free.',
    price: 24,
    category: 'belleza',
    stock: 20,
    image: '',
    sellerId: 'demo-seller',
    sellerName: 'Tienda Demo',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    name: 'Auriculares Bluetooth',
    description: 'Auriculares inalámbricos con cancelación de ruido activa, 30 horas de batería y sonido de alta fidelidad. Diseño plegable y cómodo para uso prolongado.',
    price: 59,
    category: 'electronica',
    stock: 7,
    image: '',
    sellerId: 'demo-seller',
    sellerName: 'Tienda Demo',
    createdAt: now,
    updatedAt: now,
  },
];

export const DEMO_ACTIVITIES: Activity[] = [
  {
    id: uuidv4(),
    type: 'product_created',
    description: 'Producto "iPhone 14 Pro" creado',
    productId: DEMO_PRODUCTS[0].id,
    productName: 'iPhone 14 Pro',
    timestamp: now,
  },
  {
    id: uuidv4(),
    type: 'product_created',
    description: 'Producto "Camiseta Oversize" creado',
    productId: DEMO_PRODUCTS[1].id,
    productName: 'Camiseta Oversize',
    timestamp: now,
  },
  {
    id: uuidv4(),
    type: 'product_viewed',
    description: 'Vista en producto "Lámpara Minimalista"',
    productId: DEMO_PRODUCTS[2].id,
    productName: 'Lámpara Minimalista',
    timestamp: now,
  },
];
