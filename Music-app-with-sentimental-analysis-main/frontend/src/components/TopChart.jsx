import React, { useRef, useState, useEffect } from 'react';
import { ChevronRight, ChevronLeft, Play, Pause, Heart } from 'lucide-react';
import { useMusicPlayer } from '../contexts/MusicPlayerContext';
import { toast } from 'react-hot-toast';

const TopChart = ({ tracks = [] }) => {
  const containerRef = useRef(null);
  const [showRight, setShowRight] = useState(true);
  const [showLeft, setShowLeft] = useState(false);
  const [likedSongs, setLikedSongs] = useState(new Set());
  const { currentTrack, isPlaying, playTrack, togglePlayPause } = useMusicPlayer();
  const scrollAmount = 300;

  useEffect(() => {
    fetchLikedSongs();
  }, []);

  const fetchLikedSongs = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('http://localhost:5000/api/liked-songs', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          const likedSet = new Set(data.data.map(song => song.songId));
          setLikedSongs(likedSet);
        }
      }
    } catch (error) {
      console.error('Error fetching liked songs:', error);
    }
  };

  const toggleLikeSong = async (track) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login to save songs');
        return;
      }

      const isLiked = likedSongs.has(track.id);
      
      if (isLiked) {
        const response = await fetch(`http://localhost:5000/api/liked-songs/by-spotify-id/${track.id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          setLikedSongs(prev => {
            const newSet = new Set(prev);
            newSet.delete(track.id);
            return newSet;
          });
          toast.success('Removed from liked songs');
        }
      } else {
        const response = await fetch('http://localhost:5000/api/liked-songs', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            songId: track.id,
            name: track.name,
            artist: track.artists?.map(a => a.name).join(', ') || 'Unknown Artist',
            album: track.album?.name || '',
            image: track.album?.images?.[0]?.url || '',
            duration: track.duration_ms || 0,
            previewUrl: track.preview_url || ''
          }),
        });

        if (response.ok) {
          setLikedSongs(prev => new Set([...prev, track.id]));
          toast.success('Added to liked songs');
        }
      }
    } catch (error) {
      console.error('Error toggling like:', error);
      toast.error('Failed to update liked songs');
    }
  };

  const handleScroll = (direction) => {
    const container = containerRef.current;
    if (!container) return;
    const scrollPos = container.scrollLeft;
    if (direction === 'right') {
      container.scrollTo({ left: scrollPos + scrollAmount, behavior: 'smooth' });
    } else {
      container.scrollTo({ left: scrollPos - scrollAmount, behavior: 'smooth' });
    }
  };

  const handleScrollCheck = () => {
    const container = containerRef.current;
    if (!container) return;
    setShowLeft(container.scrollLeft > 0);
    setShowRight(container.scrollLeft + container.offsetWidth < container.scrollWidth - 10);
  };

  const handlePlayTrack = (track, index) => {
    if (currentTrack && currentTrack.id === track.id) {
      // Toggle play/pause for same track
      togglePlayPause();
    } else {
      // Play new track
      playTrack(track, tracks, index);
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    handleScrollCheck();
    container.addEventListener('scroll', handleScrollCheck);
    return () => {
      container.removeEventListener('scroll', handleScrollCheck);
    };
  }, [tracks]);

  return (
    <div className="px-6 py-8 relative">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Top Charts</h2>
        <p className="text-sm text-slate-400 hover:text-white cursor-pointer transition-colors">Show all</p>
      </div>
      {showLeft && (
        <button
          onClick={() => handleScroll('left')}
          className="absolute left-2 top-[50%] transform -translate-y-1/2 z-10 bg-slate-800/80 backdrop-blur-sm p-2 rounded-full text-white shadow-lg hover:bg-slate-700/80 transition-all"
        >
          <ChevronLeft />
        </button>
      )}
      <div
        ref={containerRef}
        className="flex space-x-4 sm:space-x-6 overflow-x-auto scrollbar-hide scroll-smooth"
      >
        {tracks.map((track, index) => (
          <div key={index} className="flex-shrink-0 w-40 text-center group">
            <div className="relative">
              <img
                src={track.album?.images?.[0]?.url || '/api/placeholder/160/160'}
                alt={track.name}
                className="w-40 h-40 object-cover rounded-xl mb-3 group-hover:scale-105 transition-transform shadow-lg"
              />
              {!track.preview_url && (
                <div className="absolute top-2 right-2 bg-yellow-500/90 text-black text-xs px-2 py-0.5 rounded-full font-semibold">
                  Full
                </div>
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlayTrack(track, index);
                  }}
                  className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
                >
                  {currentTrack && currentTrack.id === track.id && isPlaying ? (
                    <Pause className="w-6 h-6 text-white" />
                  ) : (
                    <Play className="w-6 h-6 text-white ml-1" />
                  )}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLikeSong(track);
                  }}
                  className={`p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors ${
                    likedSongs.has(track.id) ? 'text-red-500' : 'text-white'
                  }`}
                >
                  <Heart 
                    className="w-5 h-5" 
                    fill={likedSongs.has(track.id) ? 'currentColor' : 'none'}
                  />
                </button>
              </div>
            </div>
            <div className="w-full text-center">
              <p className="text-white text-sm font-medium leading-tight line-clamp-2 mb-1">
                {track.name}
              </p>
              <p className="text-slate-400 text-xs leading-tight line-clamp-1">
                {track.artists?.[0]?.name || 'Unknown Artist'}
              </p>
            </div>
          </div>
        ))}
      </div>
      {showRight && (
        <button
          onClick={() => handleScroll('right')}
          className="absolute right-2 top-[50%] transform -translate-y-1/2 z-10 bg-slate-800/80 backdrop-blur-sm p-2 rounded-full text-white shadow-lg hover:bg-slate-700/80 transition-all"
        >
          <ChevronRight />
        </button>
      )}
    </div>
  );
};

export default TopChart;
