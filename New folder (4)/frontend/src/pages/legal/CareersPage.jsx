import React from 'react';
import Navbar from '../../components/layout/Navbar';
import { AppFooter as Footer } from '../../components/home/DynamicHomepageComponents';

export default function CareersPage() {
  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 py-20">
        <h1 className="text-4xl md:text-5xl font-black text-white mb-10">Careers at FoodFlow</h1>
        
        <div className="space-y-6 text-gray-300 text-lg">
          <p>
            At FoodFlow, we are passionate about connecting people with their favorite food through technology. 
            We believe in innovation, teamwork, and creating exceptional customer experiences.
          </p>

          <p>
            We are always looking for talented and motivated individuals who want to contribute to the 
            future of food delivery. FoodFlow provides opportunities to learn, grow, and make a meaningful impact.
          </p>

          <p>
            If you are interested in joining our journey, feel free to contact us for future 
            opportunities and collaborations.
          </p>
        </div>

        <div className="mt-12 p-8 border border-red-900/50 bg-neutral-900 rounded-2xl">
          <h2 className="text-xl font-bold text-white mb-2">Get in touch</h2>
          <a href="mailto:careers@foodflow.com" className="text-red-500 hover:text-red-400 text-lg font-medium">
            careers@foodflow.com
          </a>
        </div>
      </div>
      <Footer />
    </div>
  );
}
