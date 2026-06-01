import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuthStore } from '@/store';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, profile, store, logout } = useAuthStore();
  const [username, setUsername] = useState(profile?.username || user?.name || '');
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/signin', { replace: true });
    }
  }, [user, navigate]);

  if (!user) {
    return null;
  }

  const handleSave = async () => {
    setIsSaving(true);
    // TODO: Call authService.updateProfile()
    console.log('💾 Saving profile:', { username });
    // Simulated save
    await new Promise(resolve => setTimeout(resolve, 500));
    setIsEditing(false);
    setIsSaving(false);
  };

  const handleLogout = async () => {
    const result = await logout();
    if (!result.error) {
      navigate('/');
    } else {
      console.error('Logout failed:', result.error);
    }
  };

  const isSeller = user.role === 'seller';
  const hasStore = !!store?.id;

  return (
    <div className="max-w-3xl mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Mi Perfil</h1>
        <p className="text-gray-600 mt-2">Administra tu información de cuenta</p>
      </div>

      {/* Main Profile Card */}
      <div className="bg-white rounded-lg shadow-md p-8 mb-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Información Personal</h2>
          
          {/* Email (Read-only) */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Correo Electrónico
            </label>
            <input
              type="email"
              value={user.email}
              disabled
              className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
            />
            <p className="text-xs text-gray-500 mt-1">El correo no se puede cambiar</p>
          </div>

          {/* Username */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre de Usuario
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={!isEditing}
              className={`w-full px-4 py-3 border rounded-lg transition ${
                isEditing
                  ? 'border-blue-500 bg-white focus:ring-2 focus:ring-blue-500'
                  : 'border-gray-300 bg-gray-50 cursor-not-allowed text-gray-600'
              }`}
            />
          </div>

          {/* Role Badge */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Rol</label>
            <div className="inline-block">
              <span
                className={`px-4 py-2 rounded-full text-sm font-medium ${
                  isSeller
                    ? 'bg-green-100 text-green-800'
                    : 'bg-blue-100 text-blue-800'
                }`}
              >
                {isSeller ? '🏪 Vendedor' : '🛍️ Comprador'}
              </span>
            </div>
          </div>
        </div>

        {/* Edit Buttons */}
        <div className="flex gap-3 pt-6 border-t border-gray-200">
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
            >
              ✏️ Editar Perfil
            </button>
          ) : (
            <>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium disabled:opacity-50"
              >
                {isSaving ? '💾 Guardando...' : '✅ Guardar Cambios'}
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="px-6 py-2 bg-gray-400 text-white rounded-lg hover:bg-gray-500 transition font-medium"
              >
                ❌ Cancelar
              </button>
            </>
          )}
        </div>
      </div>

      {/* Seller Section */}
      {isSeller && (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg shadow-md p-8 mb-8 border border-green-200">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">🏪 Tu Tienda</h2>

          {!hasStore ? (
            <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-6">
              <p className="text-yellow-900 mb-4 font-medium">
                ⚠️ Aún no has creado tu tienda. Crea una ahora para comenzar a vender.
              </p>
              <button
                onClick={() => navigate('/seller/store-setup')}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
              >
                🚀 Crear Mi Tienda
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-lg p-6 border border-green-300">
              <div className="mb-4">
                <p className="text-sm text-gray-600">Nombre de la Tienda</p>
                <p className="text-xl font-bold text-gray-900">{store.name}</p>
              </div>
              <div className="mb-6">
                <p className="text-sm text-gray-600">Descripción</p>
                <p className="text-gray-700">{store.description}</p>
              </div>
              <button
                onClick={() => navigate('/dashboard')}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
              >
                📊 Ir a Dashboard
              </button>
            </div>
          )}
        </div>
      )}

      {/* Buyer Section */}
      {!isSeller && (
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg shadow-md p-8 mb-8 border border-blue-200">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">🛍️ Tus Compras</h2>
          <p className="text-gray-700 mb-6">
            Explora miles de productos en nuestro marketplace
          </p>
          <button
            onClick={() => navigate('/marketplace')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
          >
            🏬 Ir al Marketplace
          </button>
        </div>
      )}

      {/* Account Actions */}
      <div className="bg-white rounded-lg shadow-md p-8">
        <h2 className="text-xl font-bold mb-6 text-gray-800">Cuenta</h2>
        <div className="flex gap-4">
          <button
            onClick={handleLogout}
            className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
          >
            🚪 Cerrar Sesión
          </button>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-gray-300 text-gray-900 rounded-lg hover:bg-gray-400 transition font-medium"
          >
            ← Volver a Inicio
          </button>
        </div>
      </div>
    </div>
  );
}
