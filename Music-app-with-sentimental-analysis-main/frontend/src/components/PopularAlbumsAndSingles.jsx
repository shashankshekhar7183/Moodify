import React from 'react';
import { useNavigate } from 'react-router-dom';

const PopularAlbumsAndSingles = ({ albums = [] }) => {
  const navigate = useNavigate();

  const handleAlbumClick = (album) => {
    console.log('Album clicked:', album.name);
    navigate(`/album/${album.id}`);
  };

  // Additional categories data
  const categories = [
    { name: 'Throwback', color: 'from-amber-500 to-orange-600' },
    { name: 'Workout', color: 'from-red-500 to-rose-600' },
    { name: 'Chill', color: 'from-blue-500 to-cyan-600' },
    { name: 'Party', color: 'from-purple-500 to-violet-600' },
    { name: 'Romance', color: 'from-pink-500 to-rose-600' },
    { name: 'Rock', color: 'from-slate-600 to-slate-800' }
  ];

  return (
    <div className="px-6 py-8">
      <h2 className="text-2xl font-bold text-white mb-6">Popular Albums & Singles</h2>
      
      {/* Albums Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4 mb-8">
        {albums.map((album, index) => (
          <div 
            key={index} 
            className="bg-card-gradient rounded-xl p-4 flex flex-col items-center cursor-pointer hover-lift group transition-all duration-300"
            onClick={() => handleAlbumClick(album)}
          >
            <img
              src={album.images?.[0]?.url || '/api/placeholder/96/96'}
              alt={album.name}
              className="w-24 h-24 object-cover rounded-lg mb-3 group-hover:scale-105 transition-transform shadow-lg"
            />
            <div className="w-full text-center">
              <p className="text-white text-sm font-medium leading-tight line-clamp-2 mb-1">
                {album.name}
              </p>
              <p className="text-slate-400 text-xs leading-tight line-clamp-1">
                {album.artists?.[0]?.name || 'Unknown Artist'}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Categories Section */}
      <div className="mt-8">
        <h3 className="text-xl font-bold text-white mb-4">Browse by Mood</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {categories.map((category, index) => (
            <div 
              key={index}
              className={`bg-gradient-to-r ${category.color} rounded-xl p-4 cursor-pointer hover-lift transition-all duration-300 shadow-lg`}
            >
              <div className="text-center">
                <div className="text-2xl mb-2">
                  {category.name === 'Throwback' && '🕰️'}
                  {category.name === 'Workout' && '💪'}
                  {category.name === 'Chill' && '😌'}
                  {category.name === 'Party' && '🎉'}
                  {category.name === 'Romance' && '💕'}
                  {category.name === 'Rock' && '🤘'}
                </div>
                <p className="text-white font-semibold text-sm">{category.name}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PopularAlbumsAndSingles;
