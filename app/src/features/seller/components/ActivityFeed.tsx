import { Package, Eye, Pencil, Trash2, ShoppingCart, Inbox } from 'lucide-react';
import { useActivityStore } from '@/store';

const typeConfig: Record<string, { icon: typeof Package; color: string; bg: string }> = {
  product_created: { icon: Package, color: 'text-green-600', bg: 'bg-green-50' },
  product_updated: { icon: Pencil, color: 'text-blue-600', bg: 'bg-blue-50' },
  product_deleted: { icon: Trash2, color: 'text-red-600', bg: 'bg-red-50' },
  product_viewed: { icon: Eye, color: 'text-violet-600', bg: 'bg-violet-50' },
  sale: { icon: ShoppingCart, color: 'text-amber-600', bg: 'bg-amber-50' },
};

function formatTimeAgo(timestamp: string): string {
  const now = new Date();
  const date = new Date(timestamp);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'hace un momento';
  if (seconds < 3600) return `hace ${Math.floor(seconds / 60)} min`;
  if (seconds < 86400) return `hace ${Math.floor(seconds / 3600)} h`;
  return `hace ${Math.floor(seconds / 86400)} d`;
}

export default function ActivityFeed() {
  const { getRecentActivities } = useActivityStore();
  const activities = getRecentActivities(10);

  if (activities.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-wudhi-sm p-8 text-center">
        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
          <Inbox className="h-6 w-6 text-gray-400" />
        </div>
        <p className="text-sm text-gray-500">Sin actividad reciente</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-wudhi-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100">
        <h3 className="text-sm font-semibold text-gray-900">Actividad Reciente</h3>
      </div>
      <div className="divide-y divide-gray-50">
        {activities.map((activity) => {
          const config = typeConfig[activity.type] || typeConfig.product_viewed;
          const Icon = config.icon;

          return (
            <div
              key={activity.id}
              className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
            >
              <div className={`w-8 h-8 rounded-lg ${config.bg} flex items-center justify-center flex-shrink-0`}>
                <Icon className={`h-4 w-4 ${config.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-700 truncate">{activity.description}</p>
              </div>
              <span className="text-[11px] text-gray-400 flex-shrink-0">
                {formatTimeAgo(activity.timestamp)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
