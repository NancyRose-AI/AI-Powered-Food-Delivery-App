import React from 'react';
import Navbar from '../../components/layout/Navbar';

export default function TermsConditionsPage() {
  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-10">
      <Navbar />
      <div className="max-w-4xl mx-auto mt-20">
        <h1 className="text-4xl font-black text-red-600 mb-6">Terms & Conditions</h1>
        <div className="space-y-6 text-gray-300">
          <p>By using the FoodFlow platform, you agree to these terms:</p>
          <ul className="list-decimal list-inside space-y-2">
            <li><strong>Orders:</strong> All orders are subject to availability.</li>
            <li><strong>Refunds:</strong> Refund requests must be made within 30 minutes of delivery.</li>
            <li><strong>Deliveries:</strong> We strive for timely delivery but are not responsible for delays beyond our control.</li>
            <li><strong>Responsibilities:</strong> Users are responsible for providing correct delivery addresses.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
