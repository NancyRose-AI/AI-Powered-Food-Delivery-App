import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Utensils } from 'lucide-react';

export default function EmptyState({ title = "No Restaurants Found", message = "We couldn't find any restaurants in this category at the moment. Please try another category or check back later." }) {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
      <div className="w-20 h-20 bg-gray-900 rounded-full flex items-center justify-center mb-6 border border-gray-800">
        <Utensils className="w-10 h-10 text-red-600" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-2">{title}</h2>
      <p className="text-gray-400 max-w-md mb-8">{message}</p>
      <div className="flex flex-col sm:flex-row gap-4">
        <button 
          onClick={() => navigate('/restaurants')}
          className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-full transition"
        >
          Browse All Restaurants
        </button>
        <button 
          onClick={() => navigate('/')}
          className="bg-gray-800 hover:bg-gray-700 text-white font-bold py-3 px-8 rounded-full transition"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}
