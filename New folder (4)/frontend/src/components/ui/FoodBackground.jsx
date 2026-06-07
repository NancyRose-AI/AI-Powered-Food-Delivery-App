import React from 'react';

const FoodBackground = () => {
  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none bg-[#0A0A0A]">
      {/* Dark overlay to ensure readability */}
      <div className="absolute inset-0 bg-[#0A0A0A]/95 z-10" />
      
      {/* Decorative Food Items using Emojis for recognizability */}
      <div className="absolute -top-10 -left-10 opacity-15 blur-xl text-[200px] animate-pulse">🍕</div>
      <div className="absolute top-1/4 -right-20 opacity-10 blur-xl text-[250px]">🍔</div>
      <div className="absolute bottom-1/4 -left-20 opacity-15 blur-xl text-[200px]">🍱</div>
      <div className="absolute -bottom-20 right-10 opacity-10 blur-xl text-[250px]">☕</div>
      <div className="absolute top-1/2 left-1/3 opacity-10 blur-xl text-[150px]">🍦</div>
    </div>
  );
};

export default FoodBackground;
