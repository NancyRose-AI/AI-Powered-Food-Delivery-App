import React from 'react';
import Navbar from '../../components/layout/Navbar';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-10">
      <Navbar />
      <div className="max-w-4xl mx-auto mt-20">
        <h1 className="text-4xl font-black text-red-600 mb-6">Privacy Policy</h1>
        <div className="space-y-6 text-gray-300">
          <p>At FoodFlow, we are committed to protecting your privacy. We collect data solely to provide you with the best dining experience.</p>
          <h2 className="text-xl font-bold text-white">How we protect your data:</h2>
          <ul className="list-disc list-inside space-y-2">
            <li>We use industry-standard encryption for all payment transactions.</li>
            <li>Location data is used only to show nearby restaurants and facilitate delivery.</li>
            <li>We do not share your order history with third parties without your consent.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
