import { z } from 'zod';

export const productSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido').max(100, 'Máximo 100 caracteres'),
  description: z.string().min(10, 'Mínimo 10 caracteres').max(1000, 'Máximo 1000 caracteres'),
  price: z.number().positive('El precio debe ser mayor a 0'),
  category: z.string().min(1, 'Selecciona una categoría'),
  stock: z.number().int().min(0, 'El stock no puede ser negativo'),
  image: z.string().optional(),
});

export type ProductFormData = z.infer<typeof productSchema>;

export const authSignUpSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
  username: z.string().min(3, 'Mínimo 3 caracteres').max(50, 'Máximo 50 caracteres'),
  role: z.enum(['seller', 'buyer']),
});

export type AuthSignUpData = z.infer<typeof authSignUpSchema>;

export const authSignInSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Contraseña requerida'),
});

export type AuthSignInData = z.infer<typeof authSignInSchema>;

export const storeSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido').max(100, 'Máximo 100 caracteres'),
  description: z.string().max(500, 'Máximo 500 caracteres').optional(),
  categories: z.array(z.string()).min(1, 'Selecciona al menos una categoría'),
});

export type StoreFormData = z.infer<typeof storeSchema>;

