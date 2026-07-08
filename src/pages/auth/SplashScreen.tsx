import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store } from 'lucide-react';

const SplashScreen: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/landing');
    }, 2500);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-primary via-blue-600 to-indigo-800 text-white overflow-hidden">
      {/* Animated Background Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/10 blur-3xl animate-pulse" />
        <div className="absolute bottom-20 -right-20 h-96 w-96 rounded-full bg-white/5 blur-3xl animate-pulse delay-700" />
      </div>

      {/* Logo */}
      <div className="relative flex flex-col items-center gap-6 animate-fade-in">
        <div className="flex items-center justify-center h-24 w-24 rounded-3xl bg-white/20 backdrop-blur-sm border border-white/30 shadow-2xl">
          <Store className="h-12 w-12 text-white" />
        </div>

        <div className="text-center">
          <h1 className="text-4xl font-black tracking-tight">
            Smart Microshop
          </h1>
          <p className="text-lg font-semibold text-blue-100 mt-1">Hub</p>
          <p className="text-sm text-blue-200 mt-3 font-medium">
            Digital OS for Your Kirana Store
          </p>
        </div>

        {/* Loading Dots */}
        <div className="flex items-center gap-2 mt-6">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-2 w-2 rounded-full bg-white/60"
              style={{
                animation: `pulse 1.4s ease-in-out ${i * 0.2}s infinite`
              }}
            />
          ))}
        </div>
      </div>

      {/* Version badge */}
      <div className="absolute bottom-10 text-xs text-blue-300 font-medium">
        v1.0.0 · Made in India 🇮🇳
      </div>
    </div>
  );
};

export default SplashScreen;
