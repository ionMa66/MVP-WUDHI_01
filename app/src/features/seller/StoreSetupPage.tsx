import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuthStore } from '@/store';
import { storeService } from '@/services/seller.service';

export default function StoreSetupPage() {
  const navigate = useNavigate();
  const { user, store, setStore } = useAuthStore();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'general',
    logoUrl: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If already has store, redirect to dashboard
  useEffect(() => {
    if (store?.id) {
      navigate('/dashboard', { replace: true });
    }
  }, [store?.id, navigate]);

  if (store?.id) {
    return null;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      console.log('🏪 [StoreSetup] Creating store with:', formData);

      if (!user?.id) {
        throw new Error('User not authenticated');
      }

      const result = await storeService.createStore(user.id, {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        logoUrl: formData.logoUrl || null,
      });

      if (result.error) {
        console.error('🏪 [StoreSetup] Error:', result.error);
        setError('Error creando tienda. Por favor intenta de nuevo.');
        setIsLoading(false);
        return;
      }

      console.log('🏪 [StoreSetup] Store created successfully:', result.data.id);

      // Update authStore with new store
      setStore(result.data);

      // Redirect to dashboard
      navigate('/dashboard', { replace: true });
    } catch (err) {
      console.error('🏪 [StoreSetup] Exception:', err);
      setError('Error inesperado. Por favor intenta de nuevo.');
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">🚀 Crear tu Tienda</h1>
        <p className="text-gray-600 mt-2">
          Configura los detalles de tu tienda para comenzar a vender
        </p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-6 rounded">
          <p className="text-red-900 font-medium">❌ {error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8">
        {/* Store Name */}
        <div className="mb-6">
          <label htmlFor="name" className="block text-sm font-semibold text-gray-800 mb-2">
            Nombre de la Tienda <span className="text-red-600">*</span>
          </label>
          <input
            id="name"
            type="text"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            placeholder="Ej: Mi Tienda Increíble"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          />
          <p className="text-sm text-gray-600 mt-1">
            Este es el nombre que verán los compradores
          </p>
        </div>

        {/* Store Description */}
        <div className="mb-6">
          <label htmlFor="description" className="block text-sm font-semibold text-gray-800 mb-2">
            Descripción de la Tienda <span className="text-red-600">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            required
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe tu tienda, los productos que vendes, tu misión..."
            rows={5}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          />
          <p className="text-sm text-gray-600 mt-1">
            Máximo 500 caracteres. Sé descriptivo para atraer compradores.
          </p>
        </div>

        {/* Category */}
        <div className="mb-6">
          <label htmlFor="category" className="block text-sm font-semibold text-gray-800 mb-2">
            Categoría de Tienda
          </label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white"
          >
            <option value="general">General</option>
            <option value="electronics">Electrónica</option>
            <option value="fashion">Moda y Accesorios</option>
            <option value="food">Alimentos y Bebidas</option>
            <option value="services">Servicios</option>
            <option value="handmade">Artesanías</option>
            <option value="books">Libros y Media</option>
            <option value="home">Hogar y Jardín</option>
            <option value="sports">Deportes y Recreación</option>
          </select>
          <p className="text-sm text-gray-600 mt-1">
            Selecciona la categoría que mejor describe tu tienda
          </p>
        </div>

        {/* Logo URL */}
        <div className="mb-8">
          <label htmlFor="logoUrl" className="block text-sm font-semibold text-gray-800 mb-2">
            URL del Logo (Opcional)
          </label>
          <input
            id="logoUrl"
            type="url"
            name="logoUrl"
            value={formData.logoUrl}
            onChange={handleChange}
            placeholder="https://example.com/logo.png"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          />
          <p className="text-sm text-gray-600 mt-1">
            Proporciona la URL de tu logo. Se redimensionará automáticamente.
          </p>
        </div>

        {/* Form Actions */}
        <div className="flex gap-4 pt-6 border-t border-gray-200">
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                ⏳ Creando tienda...
              </>
            ) : (
              <>
                ✅ Crear Tienda
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="flex-1 px-6 py-3 bg-gray-300 text-gray-800 font-semibold rounded-lg hover:bg-gray-400 transition"
          >
            ← Volver
          </button>
        </div>
      </form>

      {/* Help Section */}
      <div className="mt-12 bg-blue-50 rounded-lg p-6 border border-blue-200">
        <h3 className="text-lg font-bold text-blue-900 mb-4">💡 Consejos para tu tienda</h3>
        <ul className="space-y-3 text-blue-800">
          <li className="flex gap-3">
            <span>✓</span>
            <span>Elige un nombre único y memorable que refleje tu marca</span>
          </li>
          <li className="flex gap-3">
            <span>✓</span>
            <span>Escribe una descripción detallada para atraer más compradores</span>
          </li>
          <li className="flex gap-3">
            <span>✓</span>
            <span>Selecciona la categoría correcta para mejorar la visibilidad</span>
          </li>
          <li className="flex gap-3">
            <span>✓</span>
            <span>Usa un logo de alta calidad para profesionalismo</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
