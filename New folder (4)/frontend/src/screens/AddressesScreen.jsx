import { useState } from 'react';
import { MapPin, Star, Pencil } from 'lucide-react';
import TopBar from '../components/ui/TopBar';
import Card from '../components/ui/Card';
import { useSelector } from 'react-redux';
import SimpleLocationSelector from '../components/home/SimpleLocationSelector';

export default function AddressesScreen() {
  const { user } = useSelector((state) => state.auth);
  const [isEditing, setIsEditing] = useState(false);
  const addressData = user?.currentAddress;

  return (
    <div className="min-h-screen bg-surface">
      <TopBar title="CURRENT ADDRESS" backTo="/profile" />
      <div className="mx-auto max-w-2xl px-6 py-24">
        {addressData ? (
          <Card className="p-4 flex justify-between items-center">
            <div className="flex items-start gap-4">
              <div className="mt-1">
                <MapPin className="text-brand-500" size={20}/>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-black text-white italic">{addressData.label || 'Current Address'}</h4>
                  <Star size={14} className="text-brand-500 fill-brand-500" />
                </div>
                <p className="text-sm text-muted mt-1">{addressData.address}</p>
              </div>
            </div>
            <button 
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-1 text-brand-500 hover:text-brand-400 p-2"
            >
              <Pencil size={16} /> Edit
            </button>
          </Card>
        ) : (
          <div className="text-center space-y-4">
            <p className="text-muted">No address set.</p>
            <button 
              onClick={() => setIsEditing(true)}
              className="text-brand-500 font-bold"
            >
              Set Location
            </button>
          </div>
        )}
      </div>
      {isEditing && <SimpleLocationSelector onClose={() => setIsEditing(false)} />}
    </div>
  );
}
