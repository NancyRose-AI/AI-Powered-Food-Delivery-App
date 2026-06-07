import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setLocation } from '../../features/ui/locationSlice';
import { X, Crosshair, Search } from 'lucide-react';
import Button from '../ui/Button';
import { userApi } from '../../services/api';
import { refreshUser } from '../../features/auth/authSlice';

export default function SimpleLocationSelector({ onClose }) {
  const dispatch = useDispatch();
  const [address, setAddress] = useState(useSelector((state) => state.location.address) || '');
  const [coords, setCoords] = useState({ lat: null, lng: null });
  const [loading, setLoading] = useState(false);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  const handleSave = async () => {
    let finalLat = coords.lat;
    let finalLng = coords.lng;

    setLoading(true);
    // If coordinates are missing (manually entered address), try to geocode via Nominatim
    if (finalLat == null || finalLng == null || isNaN(finalLat) || isNaN(finalLng)) {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(address)}`);
        const data = await res.json();
        if (data && data.length > 0) {
          finalLat = parseFloat(data[0].lat);
          finalLng = parseFloat(data[0].lon);
        }
      } catch (err) {
        console.error('Nominatim geocoding failed:', err);
      }
    }

    // Default fallbacks if geocoding completely fails
    if (finalLat == null || finalLng == null || isNaN(finalLat) || isNaN(finalLng)) {
      finalLat = 28.6250;
      finalLng = 77.2200;
    }

    dispatch(setLocation({ address, lat: finalLat, lng: finalLng }));
    
    if (isAuthenticated) {
        try {
            await userApi.updateCurrentAddress({
                label: 'Current',
                address,
                latitude: finalLat,
                longitude: finalLng
            });
            dispatch(refreshUser()); // Refresh user state from DB
        } catch (error) {
            console.error('Failed to update address:', error);
        }
    }
    
    setLoading(false);
    onClose();
  };

  const detectLocation = async () => {
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await response.json();
          if (data && data.address) {
            const { suburb, village, town, city, state } = data.address;
            const area = suburb || village || town || '';
            const locationString = `${area ? area + ', ' : ''}${city || ''}, ${state || ''}`.replace(/^, |, $/, '');
            setAddress(locationString || 'Detected location');
          } else {
            setAddress('Detected location');
          }
        } catch (error) {
          console.error('Reverse geocoding error:', error);
          setAddress('Detected location');
        } finally {
          setLoading(false);
        }
      },
      () => {
        alert('Could not detect location. Please enter it manually.');
        setLoading(false);
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-surface p-6 rounded-3xl w-full max-w-sm shadow-2xl border border-white/10">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-black text-white">Select Delivery Location</h2>
            <button onClick={onClose} disabled={loading} className="p-2 hover:bg-white/10 rounded-full text-white"><X size={20} /></button>
        </div>
        
        <div className="space-y-4">
            <Button onClick={detectLocation} disabled={loading} variant="secondary" className="w-full flex items-center gap-2 justify-center">
                <Crosshair size={18}/> {loading ? 'Detecting…' : 'Use Current Location'}
            </Button>
            
            <div className="relative">
                <Search className="absolute left-3 top-3.5 text-muted" size={18} />
                <input 
                    type="text" 
                    placeholder="Enter area, street, or city..." 
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      // Clear coords so save triggers geocoding
                      setCoords({ lat: null, lng: null });
                    }}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 pl-10 pr-4 py-3 text-sm text-white focus:ring-2 focus:ring-brand-500" 
                />
            </div>
        </div>

        <div className="flex gap-3 mt-8">
          <Button onClick={onClose} disabled={loading} variant="secondary" className="flex-1">Cancel</Button>
          <Button onClick={handleSave} disabled={loading} className="flex-1 bg-brand-500 text-white">
            {loading ? 'Saving…' : 'Save Location'}
          </Button>
        </div>
      </div>
    </div>
  );
}
