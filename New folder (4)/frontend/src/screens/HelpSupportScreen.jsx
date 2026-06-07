import React, { useState } from 'react';
import { Mail, Phone } from 'lucide-react';
import TopBar from '../components/ui/TopBar';
import Card from '../components/ui/Card';
import { useSelector } from 'react-redux';
import ReportIssueModal from '../components/support/ReportIssueModal';

// Configurable contact details
const SUPPORT_CONFIG = {
  EMAIL: 'nancyrosec17@gmail.com',
  PHONE: '+919999999999',
  PHONE_DISPLAY: '+91 99999 99999'
};

const faqs = [
  { q: "How do I place an order?", a: "Select items from a restaurant menu, add them to your cart, and proceed to checkout to complete your payment." },
  { q: "How do I cancel an order?", a: "You can cancel an order within 2 minutes of placing it from the order tracking screen." },
  { q: "How do I get a refund?", a: "Refunds are processed automatically if an order is cancelled or if there's an issue with the delivery. Contact support if you need assistance." },
  { q: "How do I update my address?", a: "Go to your Profile -> Current Address and click Edit to update your location." },
  { q: "How do I contact support?", a: `You can email us at ${SUPPORT_CONFIG.EMAIL} or call us at ${SUPPORT_CONFIG.PHONE_DISPLAY}.` }
];

export default function HelpSupportScreen() {
  const { user } = useSelector((state) => state.auth);
  const [showReportModal, setShowReportModal] = useState(false);

  return (
    <div className="min-h-screen bg-surface pb-20">
      <TopBar title="HELP & SUPPORT" backTo="/profile" />
      
      {showReportModal && (
        <ReportIssueModal 
          onClose={() => setShowReportModal(false)} 
          user={user} 
          supportEmail={SUPPORT_CONFIG.EMAIL} 
        />
      )}

      <div className="mx-auto max-w-2xl px-6 py-24 space-y-8">
        {/* Primary Actions */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button onClick={() => setShowReportModal(true)} className="block group text-left w-full">
            <Card className="p-6 flex flex-col items-center text-center gap-3 hover:bg-white/10 transition-all border-brand-500/20">
              <div className="p-4 rounded-full bg-brand-500/10 text-brand-500">
                <Mail size={32} />
              </div>
              <div>
                <h3 className="text-lg font-black text-white italic">Report an Issue</h3>
                <p className="text-xs text-muted mt-1">Tap to send an email</p>
              </div>
            </Card>
          </button>
          <a href={`tel:${SUPPORT_CONFIG.PHONE}`} className="block group">
            <Card className="p-6 flex flex-col items-center text-center gap-3 hover:bg-white/10 transition-all border-brand-500/20">
              <div className="p-4 rounded-full bg-brand-500/10 text-brand-500">
                <Phone size={32} />
              </div>
              <div>
                <h3 className="text-lg font-black text-white italic">Call Support</h3>
                <p className="text-xs text-muted mt-1">Tap to call support</p>
              </div>
            </Card>
          </a>
        </section>

        {/* FAQs */}
        <section>
          <h3 className="text-sm font-black text-muted uppercase tracking-widest mb-4">Frequently Asked Questions</h3>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <Card key={i} className="p-4">
                <p className="font-bold text-white text-sm">{faq.q}</p>
                <p className="text-xs text-muted mt-1">{faq.a}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* App Info */}
        <section className="text-center text-xs text-muted pt-8">
          <p>FoodFlow v1.0.0</p>
          <p>© 2026 FoodFlow Technologies</p>
        </section>
      </div>
    </div>
  );
}
