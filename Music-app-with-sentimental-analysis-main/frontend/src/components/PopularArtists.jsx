import React from 'react';
import { useNavigate } from 'react-router-dom';

const PopularArtists = ({ artists = [] }) => {
  const navigate = useNavigate();
  
  const handleArtistClick = (artist) => {
    navigate(`/artist/${artist.id}`);
  };

  return (
    <div className="px-6 py-8">
      <h2 className="text-2xl font-bold text-white mb-6">Popular Artists</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
        {artists.map((artist, index) => (
          <div 
            key={index} 
            className="bg-card-gradient rounded-xl p-4 flex flex-col items-center cursor-pointer hover-lift group transition-all duration-300"
            onClick={() => handleArtistClick(artist)}
          >
            <img
              src={artist.images?.[0]?.url || '/api/placeholder/96/96'}
              alt={artist.name}
              className="w-24 h-24 object-cover rounded-full mb-3 group-hover:scale-105 transition-transform shadow-lg"
            />
            <div className="w-full text-center">
              <p className="text-white text-sm font-medium leading-tight line-clamp-2">
                {artist.name}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PopularArtists;
