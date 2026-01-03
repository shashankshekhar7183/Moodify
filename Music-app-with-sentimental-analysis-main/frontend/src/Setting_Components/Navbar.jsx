import React from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="bg-white/80 backdrop-blur-xl shadow-lg border-b border-purple-200/50 p-4 flex justify-between items-center">
      <div className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
        Emotion Melody
      </div>
      <div className="space-x-6">
        <Link
          to="/Dashboard"
          className="relative group text-purple-700 font-medium transition-all duration-300 ease-in-out transform hover:scale-110 hover:text-purple-600"
        >
          Home
          <span className="absolute left-0 -bottom-1 w-0 h-[2px] bg-gradient-to-r from-purple-600 to-pink-600 transition-all duration-300 group-hover:w-full"></span>
        </Link>
        <Link 
          to="/detect-emotion" 
          className="text-purple-700 hover:text-purple-600 transform transition-all duration-300 hover:scale-110 font-medium"
        >
          Detect Emotion
        </Link>
        <Link 
          to="/music-player" 
          className="text-purple-700 hover:text-purple-600 font-medium transition-colors"
        >
          Music Player
        </Link>
        <Link 
          to="/favourites" 
          className="text-purple-700 hover:text-purple-600 font-medium transition-colors"
        >
          Favourites
        </Link>
        <Link 
          to="/settings" 
          className="text-purple-700 hover:text-purple-600 font-semibold bg-purple-100 px-3 py-1.5 rounded-lg transition-all hover:bg-purple-200"
        >
          Settings
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
