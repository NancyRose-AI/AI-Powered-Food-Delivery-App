import React from 'react';
import Navbar from '../../components/layout/Navbar';
import { AppFooter as Footer } from '../../components/home/DynamicHomepageComponents';

export default function AboutUsPage() {
  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 py-20">
        <h1 className="text-4xl md:text-5xl font-black text-white mb-10">About Us</h1>
        
        <div className="space-y-6 text-gray-300 text-lg">
          <h2 className="text-2xl font-bold text-white">Welcome to FoodFlow</h2>
          <p>
            FoodFlow is a modern food delivery platform designed to connect customers with their favorite 
            restaurants quickly and conveniently. Our goal is to make food ordering simple, fast, and 
            reliable for everyone.
          </p>

          <p>
            We bring together a wide variety of restaurants and cuisines in one place, allowing users 
            to explore menus, discover new dishes, and enjoy seamless online ordering. Whether it's a 
            quick snack, a family meal, or a special occasion, FoodFlow helps deliver great food right 
            to your doorstep.
          </p>

          <p>
            Our platform focuses on providing a smooth user experience with features such as restaurant 
            discovery, food search, secure online payments, order management, and real-time order tracking. 
            We continuously work to improve our services and enhance customer satisfaction.
          </p>

          <p>
            At FoodFlow, we believe that good food brings people together. Our mission is to make food 
            delivery more accessible, efficient, and enjoyable while supporting local restaurants and 
            helping them reach more customers.
          </p>

          <p>
            Thank you for choosing FoodFlow. We are committed to serving you with convenience, 
            quality, and care.
          </p>
        </div>

        <div className="mt-12 p-8 border border-red-900/50 bg-neutral-900 rounded-2xl">
          <h2 className="text-xl font-bold text-white mb-4">Contact Us</h2>
          <div className="space-y-2 text-gray-300">
            <p>📧 <a href="mailto:support@foodflow.com" className="text-red-500 hover:text-red-400">support@foodflow.com</a></p>
            <p>📞 +91 XXXXX XXXXX</p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
