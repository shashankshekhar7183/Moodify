import React from 'react';
import { Search } from 'lucide-react';

const Header = ({ firstName }) => {
  return (
    <div className="p-4 sm:p-6 pb-0">
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <div className="flex items-center gap-2 sm:gap-4">
          <button className="w-8 h-8 bg-slate-800/80 rounded-full flex items-center justify-center border border-teal-400/20 hover:border-teal-400 transition-colors">
            <span className="text-gray-300">‹</span>
          </button>
          <button className="w-8 h-8 bg-slate-800/80 rounded-full flex items-center justify-center border border-teal-400/20 hover:border-teal-400 transition-colors">
            <span className="text-gray-300">›</span>
          </button>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="relative hidden md:block">
            <input
              type="text"
              placeholder="Search by artists, songs or albums"
              className="w-60 lg:w-80 pl-10 pr-4 py-2 bg-white/95 text-gray-900 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 shadow-sm"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-4 h-4" />
          </div>
          <div className="w-8 h-8 bg-gradient-to-r from-teal-400 to-cyan-500 rounded-full flex items-center justify-center shadow-lg shadow-teal-400/30">
            <span className="text-white text-sm font-bold">
              {firstName ? firstName.charAt(0).toUpperCase() : 'U'}
            </span>
          </div>
        </div>
      </div>
      <div className="mb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          Hello, {firstName || 'User'}! 👋
        </h1>
        <p className="text-gray-400 text-sm sm:text-base">
          Discover your perfect music today
        </p>
      </div>
    </div>
  );
}

export default Header