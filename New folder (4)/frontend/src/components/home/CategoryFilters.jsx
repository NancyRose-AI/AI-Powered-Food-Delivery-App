import { useNavigate } from 'react-router-dom';
import Chip from '../ui/Chip';
import { Pizza, Sandwich, Cake, Utensils, Droplets, Coffee, IceCream, ChefHat } from 'lucide-react';

const CategoryFilters = () => {
  const navigate = useNavigate();
  const categories = [
    { name: 'Pizza', icon: Pizza },
    { name: 'Burger', icon: Sandwich },
    { name: 'Cake', icon: Cake },
    { name: 'Biryani', icon: ChefHat },
    { name: 'Juice', icon: Droplets },
    { name: 'Noodles', icon: Utensils },
    { name: 'Coffee', icon: Coffee },
    { name: 'Ice Cream', icon: IceCream },
  ];

  return (
    <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
      {categories.map((cat) => {
        const Icon = cat.icon;
        return (
          <Chip
            key={cat.name}
            onClick={() => navigate(`/category/${cat.name.toLowerCase()}`)}
            className="flex items-center gap-2 px-6 py-3 text-sm cursor-pointer"
          >
            <Icon size={16} />
            {cat.name}
          </Chip>
        );
      })}
    </div>
  );
};

export default CategoryFilters;
