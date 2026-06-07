import React from 'react';
import Navbar from '../../components/layout/Navbar';

export default function FAQPage() {
  const faqs = [
    { q: "How to place an order?", a: "Browse restaurants, add items to cart, and proceed to checkout." },
    { q: "How to track an order?", a: "Go to 'Track' in the navigation bar to see live status." },
    { q: "How to cancel an order?", a: "Cancel within 2 minutes of placement via the order details page." },
    { q: "Payment methods?", a: "We support Credit/Debit cards, UPI, and Digital Wallets." },
    { q: "Refund policy?", a: "Full refunds for incorrect/damaged items within 30 minutes of delivery." }
  ];
  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-10">
      <Navbar />
      <div className="max-w-4xl mx-auto mt-20">
        <h1 className="text-4xl font-black text-red-600 mb-8">FAQ</h1>
        <div className="space-y-6">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-gray-900 p-6 rounded-2xl">
              <h2 className="text-lg font-bold mb-2 text-white">{faq.q}</h2>
              <p className="text-gray-400">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
