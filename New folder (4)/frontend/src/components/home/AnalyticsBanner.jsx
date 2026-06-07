import Card from '../ui/Card';

const AnalyticsBanner = () => (
  <div className="grid grid-cols-2 gap-4 my-8">
    {[
      { label: 'Restaurants', val: '500+' },
      { label: 'Avg Delivery', val: '20m' },
      { label: 'Orders', val: '10k+' },
      { label: 'AI ETA', val: 'Active' },
    ].map(stat => (
      <Card key={stat.label} className="p-4 text-center">
        <p className="text-xl font-black text-brand-500">{stat.val}</p>
        <p className="text-[10px] font-bold text-muted uppercase">{stat.label}</p>
      </Card>
    ))}
  </div>
);

export default AnalyticsBanner;
