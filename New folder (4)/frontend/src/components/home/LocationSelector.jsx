import { useState } from 'react';
import { useSelector } from 'react-redux';
import { MapPin } from 'lucide-react';
import SimpleLocationSelector from './SimpleLocationSelector';

const LocationSelector = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { address } = useSelector((state) => state.location);

  return (
    <>
      <div 
        onClick={() => setIsOpen(true)}
        className="flex cursor-pointer items-center gap-2 rounded-2xl bg-white/5 px-4 py-2 border border-white/5 hover:bg-white/10 transition-colors"
      >
        <MapPin size={16} className="text-brand-500" />
        <span className="text-xs font-bold text-white truncate max-w-[150px]">
          {address ? (address.length > 20 ? address.substring(0, 20) + '...' : address) : 'Set Location'}
        </span>
      </div>
      {isOpen && <SimpleLocationSelector onClose={() => setIsOpen(false)} />}
    </>
  );
};

export default LocationSelector;
