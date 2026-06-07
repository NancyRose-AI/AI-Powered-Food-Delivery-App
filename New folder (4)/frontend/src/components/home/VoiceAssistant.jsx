import { useState, useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, X, Volume2, HelpCircle, Check, AlertCircle, ShoppingBag } from 'lucide-react';
import { globalSearch } from '../../features/restaurant/restaurantSlice';
import { addToCart, clearCart } from '../../features/cart/cartSlice';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export default function VoiceAssistant() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [status, setStatus] = useState('idle'); // idle | listening | processing | success | error
  const [message, setMessage] = useState('');
  const [supported, setSupported] = useState(true);
  
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setStatus('listening');
      setTranscript('');
      setMessage('Listening for your command...');
    };

    recognition.onresult = async (event) => {
      const resultText = event.results[0][0].transcript;
      setTranscript(resultText);
      setStatus('processing');
      setMessage(`Analyzing command: "${resultText}"`);
      await parseAndExecuteCommand(resultText);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      setStatus('error');
      if (event.error === 'not-allowed') {
        setMessage('Microphone access denied. Please check your browser permissions.');
        speak('Microphone access denied');
      } else {
        setMessage('Oops, I couldn\'t hear that clearly. Please try again.');
        speak('Please try again');
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
  }, []);

  const startListening = () => {
    if (!supported) {
      setMessage('Speech recognition is not supported in this browser. Please use Chrome or Safari.');
      setStatus('error');
      setIsOpen(true);
      return;
    }
    
    setIsOpen(true);
    try {
      recognitionRef.current.start();
    } catch (err) {
      console.warn('Recognition already started:', err);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  const closeAssistant = () => {
    stopListening();
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsOpen(false);
    setStatus('idle');
    setTranscript('');
    setMessage('');
  };

  const speak = (text) => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const parseAndExecuteCommand = async (command) => {
    const text = command.toLowerCase().trim();

    // 1. Navigation Commands
    if (text.includes('checkout') || text.includes('pay now') || text.includes('pay total')) {
      speak('Navigating to checkout');
      setMessage('Navigating to checkout...');
      setStatus('success');
      setTimeout(() => {
        closeAssistant();
        navigate('/checkout');
      }, 1500);
      return;
    }

    if (text.includes('go to cart') || text.includes('view cart') || text.includes('show cart') || text.includes('open cart') || text === 'cart') {
      speak('Opening your cart');
      setMessage('Opening your cart...');
      setStatus('success');
      setTimeout(() => {
        closeAssistant();
        navigate('/cart');
      }, 1500);
      return;
    }

    if (text.includes('go home') || text.includes('home screen') || text.includes('show home') || text.includes('open home')) {
      speak('Going home');
      setMessage('Navigating to home screen...');
      setStatus('success');
      setTimeout(() => {
        closeAssistant();
        navigate('/home');
      }, 1500);
      return;
    }

    if (text.includes('profile') || text.includes('my account')) {
      speak('Opening your profile');
      setMessage('Opening profile page...');
      setStatus('success');
      setTimeout(() => {
        closeAssistant();
        navigate('/profile');
      }, 1500);
      return;
    }

    if (text.includes('order history') || text.includes('my orders') || text.includes('track order')) {
      speak('Opening orders screen');
      setMessage('Opening order history...');
      setStatus('success');
      setTimeout(() => {
        closeAssistant();
        navigate('/orders');
      }, 1500);
      return;
    }

    // 2. Clear Cart Commands
    if (text.includes('clear cart') || text.includes('empty cart') || text.includes('clear my cart') || text.includes('empty my cart')) {
      try {
        await dispatch(clearCart()).unwrap();
        speak('Cart cleared successfully');
        setMessage('Your cart has been cleared.');
        setStatus('success');
        setTimeout(closeAssistant, 2000);
      } catch (err) {
        setStatus('error');
        setMessage('Failed to clear cart. Please try again.');
        speak('Failed to clear cart');
      }
      return;
    }

    // 3. Add to Cart Commands
    // Strip prefixes: "add burger", "order pizza", "want sandwich", etc.
    let cleaned = text
      .replace(/^(add|order|want|put|get|can i have|buy|give me|i want to order|please add)\s+/i, '')
      .replace(/\s+(in my cart|into my cart|to my cart|cart|please|now)$/i, '');

    // Extract quantity if specified (e.g. "two burgers")
    let quantity = 1;
    const qtyMatch = cleaned.match(/^(one|two|three|four|five|1|2|3|4|5)\s+(.*)/i);
    if (qtyMatch) {
      const qtyWords = { one: 1, two: 2, three: 3, four: 4, five: 5 };
      const qtyStr = qtyMatch[1].toLowerCase();
      quantity = qtyWords[qtyStr] || parseInt(qtyStr, 10) || 1;
      cleaned = qtyMatch[2]; // remaining is the food name
    }

    if (!cleaned) {
      setStatus('error');
      setMessage('I couldn\'t extract the food name. Try saying "Add Cheeseburger".');
      speak('Please try again');
      return;
    }

    try {
      // Perform Search
      const searchRes = await dispatch(globalSearch(cleaned)).unwrap();
      const matchedFoods = searchRes?.foods || [];

      if (matchedFoods.length === 0) {
        setStatus('error');
        setMessage(`Could not find any food matching "${cleaned}".`);
        speak(`Could not find any food matching ${cleaned}`);
        return;
      }

      // Add best matching food item to cart
      const targetFood = matchedFoods[0];
      const foodId = targetFood._id;
      const restaurantId = targetFood.restaurantId?._id || targetFood.restaurantId;
      const restaurantName = targetFood.restaurantId?.name || 'Restaurant';

      await dispatch(addToCart({ 
        foodId, 
        quantity, 
        restaurantId,
        specialInstructions: 'Added via Voice Assistant' 
      })).unwrap();

      setStatus('success');
      setMessage(`Added ${quantity} x "${targetFood.name}" from "${restaurantName}" to cart!`);
      speak(`Added ${targetFood.name} to your cart`);
      setTimeout(closeAssistant, 2500);

    } catch (err) {
      console.error('Voice add failed:', err);
      setStatus('error');
      setMessage(err?.message || 'Failed to add item to cart. Please try again.');
      speak('An error occurred');
    }
  };

  return (
    <>
      {/* Microphone Icon Button next to search */}
      <button
        onClick={startListening}
        className="flex items-center justify-center h-10 w-10 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-premium transition-all duration-300 hover:scale-105 active:scale-95 shrink-0"
        title="Order with Voice"
        type="button"
      >
        <Mic className="w-5 h-5 animate-pulse" />
      </button>

      {/* Voice Assistant Overlay Modal — rendered via portal-like fixed overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 9999 }}
            className="flex items-center justify-center bg-black/90 backdrop-blur-md px-6"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              style={{ position: 'relative', width: '100%', maxWidth: '480px' }}
              className="bg-gray-950 border border-gray-800 rounded-3xl p-8 shadow-2xl"
            >
              {/* Close Button */}
              <button
                onClick={closeAssistant}
                style={{ position: 'absolute', top: '1.5rem', right: '1.5rem' }}
                className="text-gray-500 hover:text-white transition-colors z-10"
              >
                <X className="w-6 h-6" />
              </button>

              {/* Header — centered */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }} className="text-xl font-black italic text-red-500 uppercase tracking-wider mb-2">
                  <Volume2 className="w-5 h-5 text-red-500" /> Voice Assistant
                </h2>

                {/* Animation Ripple */}
                <div style={{ position: 'relative', width: '160px', height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '1.5rem 0' }}>
                  <AnimatePresence>
                    {isListening && (
                      <>
                        <motion.div
                          initial={{ scale: 0.8, opacity: 0.5 }}
                          animate={{ scale: 2.2, opacity: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ repeat: Infinity, duration: 1.5, ease: 'easeOut' }}
                          style={{ position: 'absolute', width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#ef4444' }}
                        />
                        <motion.div
                          initial={{ scale: 0.8, opacity: 0.5 }}
                          animate={{ scale: 1.6, opacity: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ repeat: Infinity, duration: 1.5, ease: 'easeOut', delay: 0.5 }}
                          style={{ position: 'absolute', width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#ef4444' }}
                        />
                      </>
                    )}
                  </AnimatePresence>

                  <div
                    style={{ zIndex: 10, width: '96px', height: '96px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid', transition: 'all 0.5s' }}
                    className={`${
                      status === 'listening' ? 'bg-red-600 border-red-500 text-white shadow-premium' :
                      status === 'processing' ? 'bg-orange-600 border-orange-500 text-white animate-spin' :
                      status === 'success' ? 'bg-green-600 border-green-500 text-white' :
                      status === 'error' ? 'bg-rose-600 border-rose-500 text-white' :
                      'bg-gray-800 border-gray-700 text-gray-400'
                    }`}
                  >
                    {status === 'success' ? <Check className="w-10 h-10" /> :
                     status === 'error' ? <AlertCircle className="w-10 h-10" /> :
                     isListening ? <Mic className="w-10 h-10" /> : <MicOff className="w-10 h-10" />}
                  </div>
                </div>

                {/* Status message — centered */}
                <div style={{ minHeight: '4rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%', gap: '8px', padding: '0 8px' }}>
                  {message && (
                    <p style={{ textAlign: 'center', margin: 0 }} className="text-white text-base font-black tracking-tight">
                      {message}
                    </p>
                  )}
                  {transcript && (
                    <p style={{ textAlign: 'center', margin: 0, width: '100%' }} className="text-sm font-semibold italic text-gray-400 bg-gray-900/50 py-2.5 px-4 rounded-xl border border-gray-800">
                      &ldquo;{transcript}&rdquo;
                    </p>
                  )}
                </div>
              </div>

              {/* Guide Box */}
              <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid #111827', width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }} className="text-gray-400 text-xs font-bold uppercase tracking-wider">
                  <HelpCircle className="w-4 h-4 text-gray-500" /> Try Saying:
                </div>
                <div style={{ display: 'grid', gap: '8px' }}>
                  {[
                    ['Add', 'Pepperoni Pizza'],
                    ['Order', 'Butter Chicken'],
                    ['Clear my', 'Cart'],
                    ['Go to', 'Checkout'],
                  ].map(([prefix, item]) => (
                    <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(17,24,39,0.3)', padding: '8px 12px', borderRadius: '12px', border: '1px solid rgba(17,24,39,0.5)' }}>
                      <span className="text-red-500 font-bold text-sm">•</span>
                      <span className="text-xs font-medium text-gray-500">"<span className="text-gray-400">{prefix}</span> <strong className="text-white font-bold">{item}</strong>"</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
