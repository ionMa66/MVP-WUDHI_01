import { Plus, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useUIStore, useAuthStore } from '@/store';

export default function QuickActions() {
  const navigate = useNavigate();
  const { toggleProductModal } = useUIStore();
  const { store } = useAuthStore();

  const actions = [
    {
      label: 'Nuevo Producto',
      description: 'Añadir al catálogo',
      icon: Plus,
      variant: 'primary' as const,
      onClick: () => toggleProductModal(),
    },
    {
      label: 'Ver Catálogo',
      description: 'Vista pública',
      icon: ExternalLink,
      variant: 'default' as const,
      onClick: () => {
        if (store?.id) {
          navigate(`/store/${store.id}`);
        }
      },
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {actions.map((action) => {
        const Icon = action.icon;
        const isPrimary = action.variant === 'primary';

        return (
          <button
            key={action.label}
            onClick={action.onClick}
            className={`flex items-center gap-3 p-5 rounded-xl border transition-all duration-200 text-left hover-lift ${
              isPrimary
                ? 'bg-violet-50 border-[#6d28d9] hover:bg-violet-100'
                : 'bg-white border-gray-200 hover:border-gray-300'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                isPrimary ? 'bg-[#6d28d9]' : 'bg-gray-100'
              }`}
            >
              <Icon className={`h-5 w-5 ${isPrimary ? 'text-white' : 'text-gray-600'}`} />
            </div>
            <div>
              <p
                className={`text-sm font-semibold ${
                  isPrimary ? 'text-[#6d28d9]' : 'text-gray-900'
                }`}
              >
                {action.label}
              </p>
              <p className="text-xs text-gray-500">{action.description}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
