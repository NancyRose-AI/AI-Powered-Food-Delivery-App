import { motion } from 'framer-motion';
import Card from '../ui/Card';

const LiveRiderTracker = () => {
  const steps = ['Placed', 'Preparing', 'Picked', 'On Way', 'Delivered'];
  const currentStep = 2; // Demo: Picked Up

  return (
    <Card className="p-6 mb-8 border-brand-500/20 bg-brand-500/5">
      <h3 className="text-sm font-black uppercase tracking-widest text-brand-500 mb-4">Live Tracking</h3>
      <div className="relative flex justify-between items-center mb-6">
        {steps.map((step, i) => (
          <div key={step} className="flex flex-col items-center">
            <div className={`w-3 h-3 rounded-full ${i <= currentStep ? 'bg-brand-500' : 'bg-gray-700'}`} />
            <span className="text-[10px] font-bold mt-2 text-white">{step}</span>
          </div>
        ))}
        <div className="absolute top-1.5 left-0 w-full h-0.5 bg-gray-700 -z-10" />
      </div>
      <p className="text-center text-sm font-bold text-white">Estimated Arrival: <span className="text-brand-500">12 mins</span></p>
    </Card>
  );
};

export default LiveRiderTracker;
