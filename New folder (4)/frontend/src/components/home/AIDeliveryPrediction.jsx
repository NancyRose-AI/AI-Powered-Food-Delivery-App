import Card from '../ui/Card';

const AIDeliveryPrediction = () => {
  return (
    <Card className="p-6 mb-8 bg-black/40 border-brand-600/30">
      <h3 className="text-sm font-black uppercase tracking-widest text-brand-500 mb-2">AI ETA Prediction</h3>
      <div className="flex justify-between items-end">
        <div>
          <p className="text-3xl font-black text-white">28<span className="text-lg text-muted font-normal ml-1">mins</span></p>
          <p className="text-xs text-muted">Based on real-time traffic</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-bold text-green-400">Confidence: 94%</p>
          <p className="text-xs text-muted">Weather: Sunny</p>
        </div>
      </div>
    </Card>
  );
};

export default AIDeliveryPrediction;
