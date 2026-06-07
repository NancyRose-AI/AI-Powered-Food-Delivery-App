import Card from '../ui/Card';
import Button from '../ui/Button';

const SubscriptionSection = () => (
  <Card className="p-6 bg-gradient-to-br from-brand-900 to-black border-brand-500/30">
    <h3 className="text-xl font-black text-white mb-4">FlowPass Subscription</h3>
    <div className="flex gap-4">
      {['Basic', 'Gold', 'Pro'].map(plan => (
        <div key={plan} className="p-3 border border-white/10 rounded-xl flex-1 text-center">
          <p className="text-sm font-bold text-white">{plan}</p>
          <Button variant="secondary" className="mt-2 w-full text-[10px]">Select</Button>
        </div>
      ))}
    </div>
  </Card>
);

export default SubscriptionSection;
