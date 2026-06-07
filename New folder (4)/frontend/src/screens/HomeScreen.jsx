import { motion } from 'framer-motion';
import TopBar from '../components/ui/TopBar';
import LocationSelector from '../components/home/LocationSelector';
import NotificationBell from '../components/home/NotificationBell';
import { SearchBar, FoodCategories, TopRatedItems, NearbyRestaurants, AppFooter } from '../components/home/DynamicHomepageComponents';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

export default function HomeScreen() {
  return (
    <div className="min-h-screen bg-black text-white">
      <TopBar 
        transparent 
        title={<span className="font-black italic text-red-600">FOODFLOW</span>}
        rightSlot={<div className="flex gap-2"><NotificationBell /><LocationSelector /></div>}
      />

      <main className="pt-24 pb-12 max-w-7xl mx-auto">
        <SearchBar />
        <FoodCategories />
        <TopRatedItems />
        <NearbyRestaurants />
      </main>

      <AppFooter />
    </div>
  );
}
