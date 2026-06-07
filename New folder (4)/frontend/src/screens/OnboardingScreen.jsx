import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, Sparkles, ShieldCheck, Zap } from 'lucide-react';
import Button from '../components/ui/Button';

const steps = [
  {
    icon: Sparkles,
    title: 'Premium Selection',
    desc: 'Handpicked restaurants with the highest hygiene and quality standards.',
    color: 'text-brand-500'
  },
  {
    icon: Zap,
    title: 'Flash Delivery',
    desc: 'Experience the fastest food delivery in your city, guaranteed.',
    color: 'text-amber-500'
  },
  {
    icon: ShieldCheck,
    title: 'Secure Checkout',
    desc: 'Safe and encrypted payments with multiple ways to pay.',
    color: 'text-blue-500'
  }
];

export default function OnboardingScreen() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);

  const completeOnboarding = (target = '/login') => {
    localStorage.setItem('foodflow_onboarding_completed', 'true');
    navigate(target);
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      completeOnboarding('/login');
    }
  };

  const isLastStep = currentStep === steps.length - 1;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 py-20 bg-surface">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-[20%] right-[-10%] h-[40%] w-[40%] rounded-full bg-brand-600/10 blur-[120px]" />
        <div className="absolute bottom-[20%] left-[-10%] h-[40%] w-[40%] rounded-full bg-brand-500/10 blur-[120px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg text-center flex flex-col h-full"
      >
        <div className="flex-1 flex flex-col justify-center">
          <h1 className="text-5xl font-black tracking-tighter text-white italic uppercase leading-none">
            Experience <br /> <span className="text-brand-500">Foodflow.</span>
          </h1>
          <p className="mt-6 text-lg font-medium text-muted">
            Your journey to premium dining starts here.
          </p>

          <div className="mt-16 h-48 relative">
            <AnimatePresence mode="wait">
              <motion.div 
                key={currentStep}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 flex flex-col items-center text-center"
              >
                <div className={`grid h-20 w-20 place-items-center rounded-full bg-white/5 border border-white/5 shadow-premium mb-6 ${steps[currentStep].color}`}>
                  {(() => {
                    const Icon = steps[currentStep].icon;
                    return <Icon size={40} />;
                  })()}
                </div>
                <h3 className="text-2xl font-black text-white italic uppercase tracking-tight">{steps[currentStep].title}</h3>
                <p className="mt-3 text-base font-medium text-muted leading-relaxed max-w-sm">
                  {steps[currentStep].desc}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
          
          <div className="mt-8 flex justify-center gap-2">
            {steps.map((_, i) => (
              <div 
                key={i} 
                className={`h-2 rounded-full transition-all duration-300 ${i === currentStep ? 'w-8 bg-brand-500' : 'w-2 bg-white/20'}`}
              />
            ))}
          </div>
        </div>

        <div className="mt-20 space-y-4">
          <Button 
            className="w-full py-5 text-lg shadow-premium" 
            variant="primary"
            onClick={nextStep}
          >
            {isLastStep ? 'GET STARTED' : 'NEXT'} <ArrowRight size={20} className="ml-2" />
          </Button>
          
          <div className="flex flex-col items-center gap-3">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted">
              Already have an account? <button onClick={() => completeOnboarding('/login')} className="text-white hover:underline underline-offset-4 ml-2">Sign in</button>
            </p>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted">
              New to FoodFlow? <button onClick={() => completeOnboarding('/register')} className="text-brand-500 hover:underline underline-offset-4 ml-2">Join now</button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
