import { Plus } from 'lucide-react';
import { useUIStore } from '@/store';

export default function AddProductCard() {
  const { toggleProductModal } = useUIStore();

  return (
    <button
      onClick={() => toggleProductModal()}
      className="group flex flex-col items-center justify-center w-full aspect-[4/3] rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 hover:border-[#6d28d9] hover:bg-violet-50 transition-all duration-200 cursor-pointer"
    >
      <Plus className="h-8 w-8 text-gray-400 group-hover:text-[#6d28d9] transition-colors duration-200 mb-2" />
      <span className="text-xs font-medium text-gray-500 group-hover:text-[#6d28d9] transition-colors duration-200">
        Añadir producto
      </span>
    </button>
  );
}
