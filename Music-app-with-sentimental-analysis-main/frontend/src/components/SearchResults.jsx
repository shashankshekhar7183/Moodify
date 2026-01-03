import React from 'react';
import { Play, Pause, X } from 'lucide-react';
import { useMusicPlayer } from '../contexts/MusicPlayerContext';

const SearchResults = ({ results, onClose, query, isDropdown = false }) => {
  const { currentTrack, isPlaying, playTrack, togglePlayPause } = useMusicPlayer();

  const handlePlayTrack = (track, index) => {
    if (currentTrack && currentTrack.id === track.id) {
      togglePlayPause();
    } else {
      playTrack(track, tracks, index);
      if (isDropdown) onClose();
    }
  };

  // Backend returns data.body.tracks which has items array
  const tracks = results?.items || [];

  if (!results || tracks.length === 0) {
    if (isDropdown) {
      return (
        <div className="p-4 text-center">
          <p className="text-slate-400">No results found for "{query}"</p>
        </div>
      );
    }
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-indigo-900 rounded-xl p-6 max-w-md w-full">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-white">Search Results</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
          </div>
          <p className="text-gray-400">No results found for "{query}"</p>
        </div>
      </div>
    );
  }

  if (isDropdown) {
    return (
      <div className="p-3">
        {tracks.slice(0, 10).map((track, index) => (
          <div
            key={track.id}
            className="flex items-center space-x-4 p-3 rounded-lg hover:bg-slate-700/50 transition-colors group cursor-pointer"
            onClick={() => handlePlayTrack(track, index)}
          >
            <div className="relative">
              <img
                src={track.album?.images?.[1]?.url || track.album?.images?.[0]?.url || ''}
                alt={track.name}
                className="w-14 h-14 rounded-lg object-cover"
              />
              {!track.preview_url && (
                <div className="absolute -top-1 -right-1 bg-yellow-500 text-black text-[10px] px-1.5 py-0.5 rounded-full font-semibold">
                  Full
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium truncate text-base">{track.name}</p>
              <p className="text-slate-400 text-sm truncate">
                {track.artists?.map(a => a.name).join(', ') || 'Unknown Artist'}
              </p>
              <p className="text-slate-500 text-xs truncate">
                {track.album?.name || 'Unknown Album'}
              </p>
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
              {currentTrack && currentTrack.id === track.id && isPlaying ? (
                <Pause size={20} className="text-green-500" />
              ) : (
                <Play size={20} className="text-green-500" />
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 overflow-y-auto p-4">
      <div className="max-w-4xl mx-auto bg-indigo-900 rounded-xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-white">
            Search Results for "{query}"
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-2"
          >
            <X size={24} />
          </button>
        </div>
        
        <div className="space-y-2">
          {tracks.map((track, index) => (
            <div
              key={track.id}
              className="flex items-center space-x-4 p-3 rounded-lg hover:bg-indigo-800 transition-colors group"
            >
              <div className="relative">
                <img
                  src={track.album?.images?.[2]?.url || track.album?.images?.[0]?.url || ''}
                  alt={track.name}
                  className="w-12 h-12 rounded object-cover"
                />
                {!track.preview_url && (
                  <div className="absolute -top-1 -right-1 bg-yellow-500 text-black text-[10px] px-1.5 py-0.5 rounded-full font-semibold">
                    Full
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium truncate">{track.name}</p>
                <p className="text-gray-400 text-sm truncate">
                  {track.artists?.map(a => a.name).join(', ') || 'Unknown Artist'}
                </p>
              </div>
              <button
                onClick={() => handlePlayTrack(track, index)}
                className="flex-shrink-0 p-2 rounded-full bg-green-500 hover:bg-green-600 transition-colors"
              >
                {currentTrack && currentTrack.id === track.id && isPlaying ? (
                  <Pause size={20} className="text-white" />
                ) : (
                  <Play size={20} className="text-white ml-0.5" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SearchResults;

