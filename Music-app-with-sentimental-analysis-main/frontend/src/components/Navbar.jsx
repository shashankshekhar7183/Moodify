import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, ChevronDown } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import SearchResults from './SearchResults';

const Navbar = ({ firstName, showGreeting = true }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const searchTimeoutRef = useRef(null);
  const searchContainerRef = useRef(null);
  const profileMenuRef = useRef(null);
  const location = useLocation();

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/Dashboard': return 'Home';
      case '/history': return 'Listening History';
      case '/detect-emotion': return 'Emotion Detection';
      case '/settings': return 'Settings';
      default: return 'SoundMood';
    }
  };

  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (!searchQuery.trim()) {
      setSearchResults(null);
      setShowResults(false);
      return;
    }

    setIsSearching(true);
    setShowResults(true);
    searchTimeoutRef.current = setTimeout(() => {
      performSearch(searchQuery);
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  const performSearch = async (query) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/spotify/search?q=${encodeURIComponent(query)}&limit=20`
      );
      const data = await response.json();
      setSearchResults(data);
      setIsSearching(false);
    } catch (error) {
      console.error('Search error:', error);
      setIsSearching(false);
    }
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleCloseResults = () => {
    setShowResults(false);
    setSearchQuery('');
    setSearchResults(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('firstName');
    window.location.href = '/';
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setShowResults(false);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <>
      <div className="bg-slate-900/95 backdrop-blur-xl border-b border-slate-700/50 sticky top-0 z-50">
        {/* Top navigation bar */}
        <div className="flex justify-between items-center px-6 py-4">
          <div>
            <h2 className="text-xl font-semibold text-white">{getPageTitle()}</h2>
            {showGreeting && (
              <p className="text-slate-400 text-sm mt-1">
                Welcome back, {firstName || 'User'}
              </p>
            )}
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Search Bar */}
            <div className="relative hidden md:block" ref={searchContainerRef}>
              <input
                type="text"
                placeholder="Search artists, songs, albums..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="bg-slate-800/50 backdrop-blur-sm border border-slate-600/50 text-sm px-4 py-2.5 pr-10 rounded-xl text-white placeholder-slate-400 outline-none w-96 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
              />
              {isSearching ? (
                <div className="absolute right-3 top-3 h-4 w-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Search className="absolute right-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
              )}
              
              {/* Dropdown Search Results */}
              {showResults && (
                <div className="absolute top-full left-0 w-[500px] mt-2 bg-slate-800/95 backdrop-blur-xl border border-slate-700/50 rounded-xl shadow-2xl max-h-[500px] overflow-y-auto z-50">
                  <SearchResults
                    results={searchResults}
                    onClose={handleCloseResults}
                    query={searchQuery}
                    isDropdown={true}
                  />
                </div>
              )}
            </div>

            {/* Notifications */}
            <button className="relative p-2 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl transition-all">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
            </button>

            {/* User Profile */}
            <div className="relative" ref={profileMenuRef}>
              <button 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-3 p-2 hover:bg-slate-800/50 rounded-xl transition-all group"
              >
                <div className="w-8 h-8 bg-accent-gradient rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm font-bold">
                    {firstName && firstName.length > 0 ? firstName.charAt(0).toUpperCase() : 'U'}
                  </span>
                </div>
                <div className="hidden sm:block">
                  <p className="text-white text-sm font-medium">{firstName || 'User'}</p>
                  <p className="text-slate-400 text-xs">Premium</p>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
              </button>
              
              {/* Profile Dropdown */}
              {showProfileMenu && (
                <div className="absolute top-full right-0 mt-2 w-48 bg-slate-800/95 backdrop-blur-xl border border-slate-700/50 rounded-xl shadow-2xl z-50">
                  <div className="p-2">
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-2 text-white hover:bg-slate-700/50 rounded-lg transition-colors"
                    >
                      Log out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      

    </>
  );
};

export default Navbar;
