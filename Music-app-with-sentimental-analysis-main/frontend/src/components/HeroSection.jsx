import React from 'react';
import { Play, Music, Headphones } from 'lucide-react';

const HeroSection = () => {
  return (
    <div className="px-6 py-6">
      <div className="bg-card-gradient rounded-2xl p-8 text-white relative overflow-hidden border border-slate-700/30">
        {/* Background pattern */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full -translate-y-16 translate-x-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-cyan-500/10 rounded-full translate-y-12 -translate-x-12"></div>
        
        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row items-center justify-between">
            <div className="text-center sm:text-left mb-6 sm:mb-0">
              <h1 className="text-3xl sm:text-4xl font-bold mb-3 gradient-text">
                Discover Your Perfect Music
              </h1>
              <p className="text-slate-300 mb-6 max-w-md">
                Explore millions of songs and create your perfect playlist based on your mood
              </p>
              <button className="bg-accent-gradient text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-500/25 transition-all hover-lift flex items-center gap-2">
                <Play className="w-5 h-5" fill="currentColor" />
                Start Listening
              </button>
            </div>
            <div className="hidden sm:block">
              <div className="w-32 h-32 bg-blue-500/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-blue-500/30">
                <Headphones className="w-16 h-16 text-blue-300" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;