import React from 'react';
import Navbar from '../../components/layout/Navbar';

export default function ContactUsPage() {
  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-10">
      <Navbar />
      <div className="max-w-2xl mx-auto mt-20 bg-gray-900 p-8 rounded-2xl">
        <h1 className="text-3xl font-black text-red-600 mb-6">Contact Us</h1>
        <div className="space-y-4 text-gray-300">
            <p><strong>Support Email:</strong> support@foodflow.com</p>
            <p><strong>Phone:</strong> +91 123 456 7890</p>
            <p><strong>Address:</strong> 123 Main St, Salem, Tamil Nadu, India</p>
            <p><strong>Support Hours:</strong> 24/7</p>
        </div>
      </div>
    </div>
  );
}
