import { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Camera, X } from 'lucide-react';
import TopBar from '../components/ui/TopBar';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { updateProfile } from '../features/auth/authSlice';
import axios from 'axios';

export default function EditProfileScreen() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || ''
  });
  const [profileImage, setProfileImage] = useState(user?.profileImage || null);
  const fileInputRef = useRef(null);

  // Update local state if user profile changes
  useEffect(() => {
    setProfileImage(user?.profileImage || null);
  }, [user]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 1024 * 1024) { // 1MB limit
        alert("Image too large. Please choose a smaller image.");
        return;
    }
    
    // Placeholder upload logic
    try {
        const reader = new FileReader();
        reader.onloadend = () => {
            setProfileImage(reader.result);
        };
        reader.readAsDataURL(file);
    } catch (error) {
        console.error("Upload failed", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('EditProfile: Submitting payload:', { ...formData, profileImage });
    try {
        const resultAction = await dispatch(updateProfile({ ...formData, profileImage })).unwrap();
        console.log('EditProfile: Update result:', resultAction);
        alert("Profile Updated Successfully");
        navigate('/profile');
    } catch (error) {
        console.error('EditProfile: Update failed:', error);
        alert("Failed to update profile: " + (error.message || 'Unknown error'));
    }
  };

  return (
    <div className="min-h-screen bg-surface p-6 pt-24">
      <TopBar title="EDIT PROFILE" backTo="/profile" />
      <form onSubmit={handleSubmit} className="mx-auto max-w-lg space-y-6">
        <div className="flex justify-center">
            <div className="relative">
                <img 
                    src={profileImage || "https://via.placeholder.com/150"} 
                    alt="Profile" 
                    className="h-32 w-32 rounded-full object-cover border-4 border-brand-600"
                />
                <button type="button" onClick={() => fileInputRef.current.click()} className="absolute bottom-0 right-0 p-3 bg-brand-600 rounded-full text-white">
                    <Camera size={20} />
                </button>
                <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
            </div>
        </div>

        <input name="name" value={formData.name} onChange={handleInputChange} placeholder="Full Name" className="w-full p-4 rounded-xl bg-white/5 text-white" />
        <input name="email" value={formData.email} onChange={handleInputChange} placeholder="Email" className="w-full p-4 rounded-xl bg-white/5 text-white" />
        <input name="phone" value={formData.phone} onChange={handleInputChange} placeholder="Phone Number" className="w-full p-4 rounded-xl bg-white/5 text-white" />
        
        <Button type="submit" className="w-full py-4 rounded-2xl">SAVE PROFILE</Button>
      </form>
    </div>
  );
}
