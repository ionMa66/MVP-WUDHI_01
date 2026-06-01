import {
  Smartphone,
  Shirt,
  Home,
  Dumbbell,
  Sparkles,
  Apple,
  BookOpen,
  Gamepad2,
} from 'lucide-react';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Smartphone,
  Shirt,
  Home,
  Dumbbell,
  Sparkles,
  Apple,
  BookOpen,
  Gamepad2,
};

export function getCategoryIcon(iconName: string) {
  return iconMap[iconName] || Smartphone;
}
