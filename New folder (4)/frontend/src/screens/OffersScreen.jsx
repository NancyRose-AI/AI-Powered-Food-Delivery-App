import { motion } from 'framer-motion';
import { TicketPercent, ArrowRight, Zap, Gift, ShoppingBag } from 'lucide-react';
import TopBar from '../components/ui/TopBar';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const offers = [
  { id: 1, title: '50% OFF', sub: 'On your first order', code: 'FIRST50', bg: 'from-brand-600 to-brand-400', icon: Zap },
  { id: 2, title: 'FLAT ₹100', sub: 'Orders above ₹699', code: 'FLAT100', bg: 'from-amber-600 to-amber-400', icon: Gift },
  { id: 3, title: 'BUY 1 GET 1', sub: 'Selected restaurants', code: 'BOGO', bg: 'from-rose-600 to-rose-400', icon: ShoppingBag }
];

export default function OffersScreen() {
  return (
    <div className="min-h-screen bg-surface">
      <TopBar title="EXCLUSIVE OFFERS" backTo="/home" />

      <div className="mx-auto max-w-7xl px-6 py-24 sm:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter">Your Savings <br /> <span className="text-brand-500">Dashboard.</span></h2>
          <p className="mt-2 text-sm font-bold text-muted uppercase tracking-widest">Active promo codes and exclusive deals</p>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {offers.map((o) => (
            <Card key={o.id} className="p-0 overflow-hidden" hover={true}>
              <div className={`bg-gradient-to-br ${o.bg} p-8 text-white relative`}>
                <div className="absolute top-4 right-4 opacity-20">
                  <o.icon size={64} />
                </div>
                <div className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">LIMITED TIME OFFER</div>
                <div className="mt-4 text-4xl font-black tracking-tighter italic uppercase">{o.title}</div>
                <p className="mt-1 text-sm font-bold opacity-90">{o.sub}</p>
                
                <div className="mt-8 flex items-center justify-between">
                  <div className="rounded-2xl bg-black/20 px-4 py-2 border border-white/20 backdrop-blur-md">
                    <span className="text-xs font-black tracking-widest">{o.code}</span>
                  </div>
                  <Button variant="ghost" size="sm" className="text-white font-black px-0 hover:bg-transparent">
                    COPY <ArrowRight size={14} className="ml-2" />
                  </Button>
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-center gap-2 text-[10px] font-black text-muted uppercase tracking-widest italic">
                  <TicketPercent size={14} className="text-brand-500" /> Applicable on all payment methods
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Pro Banner */}
        <Card className="mt-12 p-8 bg-brand-600/10 border-brand-600/20" hover={false}>
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div>
              <h3 className="text-xl font-black text-white italic uppercase">WANT MORE DISCOUNTS?</h3>
              <p className="mt-1 text-sm font-medium text-muted">Join FoodFlow Pro for exclusive member-only pricing and free delivery.</p>
            </div>
            <Button variant="primary" className="px-10 shrink-0 shadow-premium">UPGRADE NOW</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
