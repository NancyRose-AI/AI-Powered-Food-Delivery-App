import { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Filter, Search, ArrowRight, IndianRupee } from 'lucide-react';
import TopBar from '../components/ui/TopBar';
import Chip from '../components/ui/Chip';
import FoodCard from '../components/cards/FoodCard';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { getRestaurantById } from '../data/mock';
import { useDispatch } from 'react-redux';
import { addToCart } from '../features/cart/cartSlice';

export default function FoodMenuScreen() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const r = useMemo(() => getRestaurantById(id), [id]);
  const [cat, setCat] = useState('all');
  const [search, setSearch] = useState('');

  if (!r) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-black text-white italic uppercase">Restaurant Not Found</h2>
        <Link to="/restaurants" className="mt-6"><Button variant="primary">GO BACK</Button></Link>
      </div>
    );
  }

  const handleAddToCart = (item) => {
    dispatch(addToCart({ 
      foodId: item.id, 
      name: item.name, 
      price: item.price, 
      image: item.image,
      quantity: 1,
      restaurantId: id
    }));
  };

  const filtered = useMemo(() => {
    let items = cat === 'all' ? r.menu : r.menu.filter((f) => f.category === cat);
    if (search.trim()) {
      items = items.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));
    }
    return items;
  }, [r, cat, search]);

  return (
    <div className="min-h-screen bg-surface">
      <TopBar title="EXPLORE MENU" backTo={`/restaurants/${id}`} />

      <div className="mx-auto max-w-7xl px-6 py-24 sm:px-8">
        <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-5xl font-black text-white italic uppercase tracking-tighter">{r.name}</h1>
            <p className="mt-2 text-sm font-bold text-muted uppercase tracking-widest italic">Discover our curated selection of dishes</p>
          </div>
          <Link to="/cart">
            <Button variant="secondary" className="px-8 border-white/10">
              VIEW CART <ArrowRight size={18} className="ml-2" />
            </Button>
          </Link>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-4">
          <div className="relative md:col-span-3">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
            <input
              type="text"
              placeholder="Search for a dish..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl bg-white/5 border border-white/5 px-12 py-4 text-sm font-medium text-white focus:border-brand-600/50 focus:outline-none focus:ring-4 focus:ring-brand-600/10"
            />
          </div>
          <Button variant="secondary" className="border-white/5">
            <Filter size={18} className="mr-2" /> FILTER
          </Button>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-8 no-scrollbar">
          {['all', 'Recommended', 'Main Course', 'Starters', 'Desserts', 'Beverages'].map((c) => (
            <Chip 
              key={c} 
              active={cat === c} 
              onClick={() => setCat(c)}
              className="px-8 py-3 text-[10px] font-black tracking-widest uppercase italic"
            >
              {c}
            </Chip>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((f) => (
            <FoodCard key={f.id} food={f} onAdd={() => handleAddToCart(f)} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="py-40 text-center">
            <p className="text-2xl font-black text-white/20 italic uppercase tracking-widest">No items found</p>
          </div>
        )}
      </div>
    </div>
  );
}
