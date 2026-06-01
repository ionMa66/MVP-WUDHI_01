import { CATEGORIES } from '@/lib/constants';
import { getCategoryIcon } from '@/lib/icons';
import { useProductStore } from '@/store';

interface CategoryGridProps {
  onCategoryClick?: (slug: string | null) => void;
  selectedCategory?: string | null;
}

export default function CategoryGrid({ onCategoryClick, selectedCategory }: CategoryGridProps) {
  const { selectedCategory: storeSelected, setSelectedCategory } = useProductStore();
  const activeCategory = selectedCategory ?? storeSelected;

  const handleClick = (slug: string) => {
    // If a parent provided an onCategoryClick handler, operate in "local" mode
    if (onCategoryClick) {
      if (activeCategory === slug) {
        onCategoryClick(null);
      } else {
        onCategoryClick(slug);
      }
      return;
    }

    // Otherwise fall back to store-driven behavior (backwards compatibility)
    if (activeCategory === slug) {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(slug);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Categorías</h2>
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {CATEGORIES.map((cat) => {
          const IconComponent = getCategoryIcon(cat.icon);
          const isSelected = activeCategory === cat.slug;
          return (
            <button
              key={cat.id}
              onClick={() => handleClick(cat.slug)}
              className={`flex flex-col items-center justify-center flex-shrink-0 w-[100px] h-[80px] sm:w-[120px] sm:h-[100px] rounded-xl border transition-all duration-200 ${
                isSelected
                  ? 'border-[#6d28d9] bg-violet-50 shadow-wudhi-md'
                  : 'border-gray-200 bg-white shadow-wudhi-sm hover:shadow-wudhi-md hover:-translate-y-0.5'
              }`}
            >
              <IconComponent
                className={`h-6 w-6 mb-1.5 transition-colors ${
                  isSelected ? 'text-[#6d28d9]' : 'text-gray-500'
                }`}
              />
              <span
                className={`text-xs font-medium ${
                  isSelected ? 'text-[#6d28d9]' : 'text-gray-600'
                }`}
              >
                {cat.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
