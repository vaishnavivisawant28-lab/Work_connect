import React from 'react';
import { 
  Wrench, 
  Zap, 
  Brush, 
  Shirt, 
  PaintBucket, 
  Hammer, 
  Truck, 
  Sprout, 
  ChefHat, 
  Car, 
  HardHat, 
  MoreHorizontal,
  MapPin,
  Phone,
  Clock,
  Users,
  Search,
  PlusCircle,
  Home,
  Briefcase
} from 'lucide-react';

export const IconMap: Record<string, React.ElementType> = {
  Wrench,
  Zap,
  Brush,
  Shirt,
  PaintBucket,
  Hammer,
  Truck,
  Sprout,
  ChefHat,
  Car,
  HardHat,
  MoreHorizontal,
  MapPin,
  Phone,
  Clock,
  Users,
  Search,
  PlusCircle,
  Home,
  Briefcase
};

export function DynamicIcon({ name, ...props }: { name: string; [key: string]: any }) {
  const Icon = IconMap[name] || MoreHorizontal;
  return <Icon {...props} />;
}
