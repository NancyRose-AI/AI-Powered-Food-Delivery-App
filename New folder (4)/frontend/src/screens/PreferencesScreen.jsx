import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/ui/TopBar';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { apiClient } from '../services/api';
import { updatePreferences } from '../features/auth/authSlice';

export default function PreferencesScreen() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrefs = async () => {
      try {
        const { data } = await apiClient.get('/user/preferences');
        setPreferences(data.data || {
            orderUpdates: true, deliveryUpdates: true, promoOffers: true, loyaltyRewards: true, subscriptionNotifications: true, newRestaurantAlerts: true
        });
      } catch (error) {
        console.error('Failed to fetch preferences', error);
        setPreferences({
            orderUpdates: true, deliveryUpdates: true, promoOffers: true, loyaltyRewards: true, subscriptionNotifications: true, newRestaurantAlerts: true
        });
      } finally {
        setLoading(false);
      }
    };
    fetchPrefs();
  }, []);

  const handleToggle = (setting) => {
    setPreferences(prev => ({ ...prev, [setting]: !prev[setting] }));
  };

  const handleSave = async () => {
    console.log('PreferencesSave: Payload:', preferences);
    try {
      const { data } = await apiClient.put('/user/preferences', preferences);
      console.log('PreferencesSave: Success Response:', data);
      dispatch(updatePreferences(data.data.notificationPreferences));
      alert("Preferences saved successfully!");
      navigate('/profile');
    } catch (error) {
      console.error('PreferencesSave: Error:', error.response?.data || error.message);
      if (error.response) {
          console.error('PreferencesSave: Status:', error.response.status);
          console.error('PreferencesSave: Data:', error.response.data);
      }
      alert("Failed to save preferences: " + (error.response?.data?.message || error.message));
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="min-h-screen bg-surface">
      <TopBar title="PREFERENCES" backTo="/profile" />
      <div className="mx-auto max-w-2xl px-6 py-24 space-y-6">
        <Card className="p-6">
            <h3 className="font-bold mb-4">Notifications</h3>
            {preferences && Object.entries(preferences).map(([key, value]) => (
                <div key={key} className="flex justify-between items-center py-2">
                    <span>{key.replace(/([A-Z])/g, ' $1')}</span>
                    <button onClick={() => handleToggle(key)} className={`w-10 h-6 rounded-full ${value ? 'bg-brand-600' : 'bg-slate-300'}`}>
                        <div className={`w-4 h-4 bg-white rounded-full transition-all ${value ? 'ml-5' : 'ml-1'}`}></div>
                    </button>
                </div>
            ))}
        </Card>
        <Button className="w-full" onClick={handleSave}>Save Preferences</Button>
      </div>
    </div>
  );
}
