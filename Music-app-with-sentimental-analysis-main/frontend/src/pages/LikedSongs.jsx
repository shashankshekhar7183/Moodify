import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { Heart, Play, MoreHorizontal, Clock, Music } from 'lucide-react';
import { useMusicPlayer } from '../contexts/MusicPlayerContext';
import { toast } from 'react-hot-toast';

const LikedSongs = () => {
  const [likedSongs, setLikedSongs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [firstName, setFirstName] = useState('');
  const navigate = useNavigate();
  const { playTrack } = useMusicPlayer();

  useEffect(() => {
    const userFirstName = localStorage.getItem('firstName');
    setFirstName(userFirstName || '');
    fetchLikedSongs();
  }, []);

  const fetchLikedSongs = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login to view liked songs');
        navigate('/');
        return;
      }

      const response = await fetch('http://localhost:5000/api/liked-songs', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 401) {
        toast.error('Please login to view liked songs');
        navigate('/');
        return;
      }

      const data = await response.json();
      if (data.success) {
        setLikedSongs(data.data || []);
      } else {
        toast.error(data.message || 'Failed to fetch liked songs');
      }
    } catch (error) {
      console.error('Error fetching liked songs:', error);
      toast.error('Failed to load liked songs');
    } finally {
      setIsLoading(false);
    }
  };

  const removeLikedSong = async (songId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/liked-songs/${songId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (data.success) {
        setLikedSongs(prev => prev.filter(song => song._id !== songId));
        toast.success('Removed from liked songs');
      } else {
        toast.error(data.message || 'Failed to remove song');
      }
    } catch (error) {
      console.error('Error removing liked song:', error);
      toast.error('Failed to remove song');
    }
  };

  const formatDuration = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = ((ms % 60000) / 1000).toFixed(0);
    return `${minutes}:${seconds.padStart(2, '0')}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Layout firstName={firstName}>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-6 mb-8">
          <div className="w-60 h-60 bg-gradient-to-br from-red-500 to-pink-600 rounded-lg flex items-center justify-center shadow-2xl">
            <Heart className="w-24 h-24 text-white" fill="currentColor" />
          </div>
          <div>
            <p className="text-sm text-slate-400 mb-2">Playlist</p>
            <h1 className="text-5xl font-bold text-white mb-4">Liked Songs</h1>
            <p className="text-slate-400">
              {firstName || 'User'} • {likedSongs.length} songs
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4 mb-6">
          <button 
            className="w-14 h-14 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center transition-all hover:scale-105 shadow-lg"
            onClick={() => {
              if (likedSongs.length > 0) {
                const convertedSongs = likedSongs.map(s => ({
                  id: s.songId || s._id,
                  name: s.name,
                  preview_url: s.previewUrl,
                  artists: [{ name: s.artist }],
                  album: { 
                    name: s.album,
                    images: [{ url: s.image }] 
                  },
                  external_urls: { spotify: s.spotifyUrl || '' }
                }));
                playTrack(convertedSongs[0], convertedSongs, 0);
                toast.success('Playing liked songs');
              }
            }}
          >
            <Play className="w-6 h-6 text-white ml-1" fill="currentColor" />
          </button>
          <button className="p-3 text-slate-400 hover:text-white transition-colors">
            <MoreHorizontal className="w-6 h-6" />
          </button>
        </div>

        {/* Songs List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-b-transparent"></div>
          </div>
        ) : likedSongs.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-10 h-10 text-slate-500" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">No liked songs yet</h3>
            <p className="text-slate-400">Songs you like will appear here</p>
          </div>
        ) : (
          <div className="bg-card-gradient backdrop-blur-sm border border-slate-700/30 rounded-xl overflow-hidden">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 px-6 py-3 text-sm text-slate-400 border-b border-slate-700/30">
              <div className="col-span-1">#</div>
              <div className="col-span-5">Title</div>
              <div className="col-span-3">Album</div>
              <div className="col-span-2">Date added</div>
              <div className="col-span-1 text-center">
                <Clock className="w-4 h-4 mx-auto" />
              </div>
            </div>

            {/* Songs */}
            <div className="divide-y divide-slate-700/30">
              {likedSongs.map((song, index) => (
                <div
                  key={song._id}
                  className="grid grid-cols-12 gap-4 px-6 py-3 hover:bg-slate-800/30 transition-colors group cursor-pointer"
                  onClick={() => {
                    // Convert database song to Spotify-like format
                    const spotifyTrack = {
                      id: song.songId || song._id,
                      name: song.name,
                      preview_url: song.previewUrl,
                      artists: [{ name: song.artist }],
                      album: { 
                        name: song.album,
                        images: [{ url: song.image }] 
                      },
                      external_urls: { spotify: song.spotifyUrl || '' }
                    };
                    
                    const convertedQueue = likedSongs.map(s => ({
                      id: s.songId || s._id,
                      name: s.name,
                      preview_url: s.previewUrl,
                      artists: [{ name: s.artist }],
                      album: { 
                        name: s.album,
                        images: [{ url: s.image }] 
                      },
                      external_urls: { spotify: s.spotifyUrl || '' }
                    }));
                    
                    playTrack(spotifyTrack, convertedQueue, index);
                    toast.success(`Playing: ${song.name}`);
                  }}
                >
                  <div className="col-span-1 flex items-center">
                    <span className="text-slate-400 group-hover:hidden">{index + 1}</span>
                    <Play className="w-4 h-4 text-white hidden group-hover:block" />
                  </div>
                  
                  <div className="col-span-5 flex items-center gap-3">
                    <img 
                      src={song.image || '/api/placeholder/50/50'} 
                      alt={song.name}
                      className="w-12 h-12 rounded object-cover"
                    />
                    <div>
                      <p className="text-white font-medium line-clamp-1">{song.name}</p>
                      <p className="text-slate-400 text-sm line-clamp-1">{song.artist}</p>
                    </div>
                  </div>
                  
                  <div className="col-span-3 flex items-center">
                    <p className="text-slate-400 text-sm line-clamp-1">{song.album || 'Unknown Album'}</p>
                  </div>
                  
                  <div className="col-span-2 flex items-center">
                    <p className="text-slate-400 text-sm">{formatDate(song.likedAt || song.createdAt)}</p>
                  </div>
                  
                  <div className="col-span-1 flex items-center justify-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeLikedSong(song._id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 text-red-400 hover:text-red-300 transition-all"
                    >
                      <Heart className="w-4 h-4" fill="currentColor" />
                    </button>
                    <span className="text-slate-400 text-sm">
                      {formatDuration(song.duration || 180000)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default LikedSongs;