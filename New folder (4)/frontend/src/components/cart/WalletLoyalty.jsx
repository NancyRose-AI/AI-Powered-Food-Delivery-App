import { Wallet, Star, Plus, Gift, CheckCircle2 } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';

export const WalletSection = () => {
  return (
    <Card className="p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Wallet className="text-brand-500" />
          <h4 className="text-lg font-black text-white italic uppercase">Wallet Balance</h4>
        </div>
        <Button variant="secondary" size="sm">
          <Plus size={16} className="mr-1" /> Add Money
        </Button>
      </div>
      <div className="bg-white/5 p-4 rounded-2xl flex items-center justify-between border border-white/5">
        <div>
          <p className="text-xs text-muted font-bold uppercase tracking-widest">Available Balance</p>
          <p className="text-2xl font-black text-white italic">₹1,250</p>
        </div>
        <div>
          <p className="text-xs text-muted font-bold uppercase tracking-widest">Cashback Earned</p>
          <p className="text-xl font-black text-green-500 italic">₹240</p>
        </div>
      </div>
      <Button className="w-full mt-4 bg-brand-500/10 text-brand-500 hover:bg-brand-500 hover:text-white">
        Apply Wallet Balance
      </Button>
    </Card>
  );
};

export const LoyaltySection = () => {
  const points = 450;
  const target = 500;
  const progress = (points / target) * 100;

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Star className="text-brand-500" />
          <h4 className="text-lg font-black text-white italic uppercase">Loyalty Points</h4>
        </div>
        <span className="text-sm font-black text-brand-500 uppercase">{points} pts</span>
      </div>

      <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
        <div className="flex justify-between text-xs font-bold text-muted mb-2">
            <span>Membership Tier: <span className="text-white">Gold</span></span>
            <span>{points} / {target} pts</span>
        </div>
        <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
            <div className="bg-brand-500 h-full rounded-full" style={{ width: `${progress}%` }}></div>
        </div>
        <p className="text-xs text-muted mt-2">
            {target - points} points remaining for special reward!
        </p>
      </div>
      
      <div className="mt-4 flex gap-2">
        <Button variant="secondary" className="flex-1 text-xs">View Rewards</Button>
        <Button className="flex-1 bg-brand-500 text-white text-xs">Redeem Points</Button>
      </div>
    </Card>
  );
};
