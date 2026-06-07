import { Wallet, Mic, Bell, Star } from 'lucide-react';
import Card from '../ui/Card';

const HomeWidgets = () => {
  return (
    <div className="grid grid-cols-2 gap-4 mb-8">
      <Card className="p-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-muted font-bold">Wallet Balance</p>
          <p className="text-xl font-black text-white">₹1,250</p>
        </div>
        <Wallet className="text-brand-500" />
      </Card>
      <Card className="p-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-muted font-bold">Loyalty Points</p>
          <p className="text-xl font-black text-white">450 pts</p>
        </div>
        <Star className="text-brand-500" />
      </Card>
      <Card className="col-span-2 p-4 flex items-center justify-between bg-brand-600/10 border-brand-600/20">
        <div className="flex items-center gap-3">
          <Mic className="text-brand-500" />
          <span className="text-sm font-bold text-white">Voice Ordering Assistant</span>
        </div>
        <button className="text-xs font-black uppercase text-brand-500 hover:underline">Tap to speak</button>
      </Card>
    </div>
  );
};

export default HomeWidgets;
