import React from 'react';
import { Home, Clock, Smile, Settings, Music, Heart, List } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();
  
  const navItems = [
    { to: '/Dashboard', icon: Home, label: 'Home' },
    { to: '/history', icon: Clock, label: 'History' },
    { to: '/detect-emotion', icon: Smile, label: 'Emotion Detection' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="w-16 sm:w-64 bg-slate-900/95 backdrop-blur-xl border-r border-slate-700/30 flex flex-col">
      {/* Logo section */}
      <div className="p-4 border-b border-slate-700/30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-accent-gradient rounded-lg flex items-center justify-center">
            <Music className="w-4 h-4 text-white" />
          </div>
          <h1 className="text-xl font-bold gradient-text hidden sm:block">SoundMood</h1>
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 px-3 py-6">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <Link 
                  to={item.to} 
                  className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${
                    isActive(item.to)
                      ? 'bg-accent-gradient text-white shadow-lg shadow-blue-500/25'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className={`w-5 h-5 transition-colors ${
                    isActive(item.to) ? 'text-white' : 'group-hover:text-blue-400'
                  }`} />
                  <span className="hidden sm:block font-medium">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        
        {/* Library Section */}
        <div className="mt-8 pt-6 border-t border-slate-700/30">
          <h3 className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-4 hidden sm:block px-3">
            Your Library
          </h3>
          <ul className="space-y-2">
            <li>
              <Link to="/liked-songs" className="w-full flex items-center gap-3 px-3 py-3 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl transition-all duration-200 group">
                <Heart className="w-5 h-5 group-hover:text-red-400 transition-colors" />
                <span className="hidden sm:block">Liked Songs</span>
              </Link>
            </li>
            <li>
              <Link to="/playlists" className="flex items-center gap-3 px-3 py-3 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl transition-all duration-200 group">
                <List className="w-5 h-5 group-hover:text-blue-400 transition-colors" />
                <span className="hidden sm:block">My Playlists</span>
              </Link>
            </li>
          </ul>
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;
