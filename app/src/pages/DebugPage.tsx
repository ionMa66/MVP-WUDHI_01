import { useAuthStore, useProductStore } from '@/store';
import { storageHealthCheck } from '@/debug/storage-health-check';

/**
 * Debug page to verify system state
 * Access at /debug/system for readable app state
 */
export default function DebugPage() {
  const { isAuthenticated, user, profile, store, loading } = useAuthStore();
  const { globalProducts, ownerProducts, storeProducts } = useProductStore();

  return (
    <div className="max-w-6xl mx-auto p-8 bg-slate-900 text-slate-100 font-mono text-sm">
      <h1 className="text-3xl font-bold mb-8 text-cyan-400">🐛 WUDHI System Debug</h1>

      {/* AUTH STATE */}
      <section className="mb-8 bg-slate-800 p-6 rounded-lg border border-slate-700">
        <h2 className="text-xl font-bold mb-4 text-cyan-300">🔐 Auth State</h2>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-slate-400">Authenticated:</span>
            <span className={isAuthenticated ? 'text-green-400 font-bold' : 'text-red-400 font-bold'}>
              {isAuthenticated ? '✅ YES' : '❌ NO'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Loading:</span>
            <span>{loading ? '⏳ YES' : '✅ NO'}</span>
          </div>
        </div>

        {user && (
          <div className="mt-4 p-4 bg-slate-700 rounded border-l-2 border-cyan-400">
            <h3 className="text-cyan-300 font-bold mb-2">User Data:</h3>
            <pre className="text-xs overflow-auto">
{JSON.stringify(
  {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  },
  null,
  2
)}
            </pre>
          </div>
        )}

        {profile && (
          <div className="mt-4 p-4 bg-slate-700 rounded border-l-2 border-cyan-400">
            <h3 className="text-cyan-300 font-bold mb-2">Profile Data:</h3>
            <pre className="text-xs overflow-auto">
{JSON.stringify(
  {
    id: profile.id,
    email: profile.email,
    role: profile.role,
  },
  null,
  2
)}
            </pre>
          </div>
        )}
      </section>

      {/* STORE STATE */}
      <section className="mb-8 bg-slate-800 p-6 rounded-lg border border-slate-700">
        <h2 className="text-xl font-bold mb-4 text-cyan-300">🏪 Store State</h2>
        
        {!store ? (
          <div className="p-4 bg-red-900 text-red-200 rounded">
            ❌ No store found
            {user?.role === 'seller' && (
              <p className="text-sm mt-2">
                Seller without store! This is a critical issue.
              </p>
            )}
          </div>
        ) : (
          <div className="p-4 bg-green-900 text-green-200 rounded">
            ✅ Store exists
            <pre className="text-xs overflow-auto mt-2">
{JSON.stringify(
  {
    id: store.id,
    name: store.name,
    owner_id: store.owner_id,
    created_at: store.created_at,
  },
  null,
  2
)}
            </pre>
          </div>
        )}
      </section>

      {/* PRODUCTS STATE */}
      <section className="mb-8 bg-slate-800 p-6 rounded-lg border border-slate-700">
        <h2 className="text-xl font-bold mb-4 text-cyan-300">📦 Products State</h2>
        <div className="flex justify-between mb-4">
          <span className="text-slate-400">Total global products:</span>
          <span className="text-green-400 font-bold">{globalProducts.length}</span>
        </div>

        {globalProducts.length === 0 ? (
          <div className="p-4 bg-yellow-900 text-yellow-200 rounded">
            ⚠️ No products loaded
          </div>
        ) : (
          <div className="max-h-48 overflow-auto">
            {globalProducts.slice(0, 5).map((product) => (
              <div key={product.id} className="p-3 bg-slate-700 rounded mb-2 border-l-2 border-yellow-400">
                <div className="font-bold text-yellow-300">{product.name}</div>
                <div className="text-xs text-slate-400">
                  Store ID: {product.sellerId || 'N/A'} | Price: ${product.price}
                </div>
              </div>
            ))}
            {globalProducts.length > 5 && (
              <div className="text-slate-400 text-xs mt-2">
                ... and {globalProducts.length - 5} more products
              </div>
            )}
          </div>
        )}
      </section>

      <section className="mb-8 bg-slate-800 p-6 rounded-lg border border-slate-700">
        <h2 className="text-xl font-bold mb-4 text-cyan-300">🧪 Stable Debug Mode</h2>
        <div className="p-4 bg-slate-900 rounded border border-slate-700 text-sm text-slate-300">
          This debug page now shows application state only and does not run raw backend bypass queries.
          Use the store state above and the console buttons below to inspect current auth, store, and product data.
        </div>
      </section>

      {/* ROLE-BASED CHECKS */}
      <section className="mb-8 bg-slate-800 p-6 rounded-lg border border-slate-700">
        <h2 className="text-xl font-bold mb-4 text-cyan-300">✅ Validation Checks</h2>
        <div className="space-y-2">
          <div className="flex justify-between p-2 bg-slate-700 rounded">
            <span>User is authenticated</span>
            <span>{isAuthenticated ? '✅' : '❌'}</span>
          </div>
          <div className="flex justify-between p-2 bg-slate-700 rounded">
            <span>User role is defined</span>
            <span>{user?.role ? '✅' : '❌'} ({user?.role || 'undefined'})</span>
          </div>
          <div className="flex justify-between p-2 bg-slate-700 rounded">
            <span>Is Seller</span>
            <span>{user?.role === 'seller' ? '✅' : '❌'}</span>
          </div>
          <div className="flex justify-between p-2 bg-slate-700 rounded">
            <span>Has Store (if seller)</span>
            <span>{user?.role === 'seller' && store?.id ? '✅' : user?.role !== 'seller' ? 'N/A' : '❌'}</span>
          </div>
          <div className="flex justify-between p-2 bg-slate-700 rounded">
            <span>Can Create Products</span>
            <span>{user?.role === 'seller' && store?.id ? '✅' : '❌'}</span>
          </div>
        </div>
      </section>

      {/* ACTION BUTTONS */}
      <section className="mb-8 bg-slate-800 p-6 rounded-lg border border-slate-700">
        <h2 className="text-xl font-bold mb-4 text-cyan-300">🚀 Quick Actions</h2>
        <div className="space-y-2">
          <button
            onClick={async () => {
              try {
                await storageHealthCheck();
                alert('Storage health check completed. Check console (F12) for full result.');
              } catch (err) {
                console.error('Storage health check error:', err);
                alert('Health check error. Check console.');
              }
            }}
            className="w-full p-2 bg-orange-600 hover:bg-orange-700 rounded font-bold"
          >
            🏥 Storage Health Check (Supabase → Upload Test)
          </button>
          <button
            onClick={() => {
              console.table({
                isAuthenticated,
                userRole: user?.role,
                hasStore: !!store?.id,
                globalProductCount: globalProducts.length,
                ownerProductCount: ownerProducts.length,
                storeProductCount: storeProducts.length,
              });
              alert('Check console (F12) for detailed table');
            }}
            className="w-full p-2 bg-cyan-600 hover:bg-cyan-700 rounded font-bold"
          >
            📊 Log Summary to Console
          </button>
          <button
            onClick={() => {
              console.log('=== FULL STATE ===');
              console.log('User:', user);
              console.log('Profile:', profile);
              console.log('Store:', store);
              console.log('Global Products:', globalProducts);
              console.log('Owner Products:', ownerProducts);
              console.log('Store Products:', storeProducts);
              alert('Full state logged to console (F12)');
            }}
            className="w-full p-2 bg-purple-600 hover:bg-purple-700 rounded font-bold"
          >
            🔍 Log Full State to Console
          </button>
        </div>
      </section>

      {/* INSTRUCTIONS */}
      <section className="bg-slate-800 p-6 rounded-lg border border-slate-700">
        <h2 className="text-xl font-bold mb-4 text-cyan-300">📖 How to Use</h2>
        <div className="space-y-2 text-slate-300">
          <p>1. <strong>Check the green/red indicators above</strong> to see system status</p>
          <p>2. <strong>If "Has Store" is ❌</strong> and user is seller, something is broken</p>
          <p>3. <strong>Open DevTools (F12)</strong> and check the console for detailed logs</p>
          <p>4. <strong>Click "Log Full State to Console"</strong> to inspect all data</p>
          <p>5. <strong>If you see role-based issues</strong>, check the Validation Checks section</p>
        </div>
      </section>
    </div>
  );
}
