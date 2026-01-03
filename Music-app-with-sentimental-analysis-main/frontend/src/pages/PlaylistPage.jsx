import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '../components/Layout';
import { useMusicPlayer } from '../contexts/MusicPlayerContext';
import { Play, ArrowLeft, Clock, MoreHorizontal, Plus, Heart } from 'lucide-react';
import { toast } from 'react-hot-toast';

const PlaylistPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { playTrack } = useMusicPlayer();

  const [pageData, setPageData] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [firstName, setFirstName] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [likedSongs, setLikedSongs] = useState(new Set());

  const isAlbum = location.pathname.startsWith('/album');

  useEffect(() => {
    const userFirstName = localStorage.getItem('firstName');
    setFirstName(userFirstName || '');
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

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const url = isAlbum
          ? `http://localhost:5000/api/spotify/page/album/${id}`
          : `http://localhost:5000/api/spotify/page/playlist/${id}`;
        
        const response = await axios.get(url);
        const data = response.data;
        
        setPageData(data);

        let tracklist = data.tracks.items || [];
        if (isAlbum) {
          // Album tracks are simplified, add album info to each
          tracklist = tracklist.map(track => ({ ...track, album: data }));
        } else {
          // Playlist tracks are nested in `track` property
          tracklist = tracklist.map(item => item.track).filter(Boolean); // Filter out null tracks
        }
        setTracks(tracklist);

      } catch (error) {
        console.error('Error fetching page data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id, isAlbum]);

  const handlePlayTrack = (track, index) => {
    playTrack(track, tracks, index);
  };

  // Save playlist to user's library
  const savePlaylistToLibrary = async () => {
    if (!pageData) return;
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login to save playlists');
        return;
      }

      const response = await fetch('http://localhost:5000/api/playlists/save-spotify', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          spotifyPlaylistId: pageData.id,
          name: pageData.name,
          description: pageData.description || `Saved ${isAlbum ? 'album' : 'playlist'}`,
          coverImage: pageData.images?.[0]?.url
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Playlist saved to your library!');
        setShowMenu(false);
      } else {
        toast.error(data.message || 'Failed to save playlist');
      }
    } catch (error) {
      console.error('Error saving playlist:', error);
      toast.error('Failed to save playlist');
    }
  };

  // Add all songs to liked songs
  const addAllSongsToLiked = async () => {
    if (!pageData) return;
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login to save songs');
        return;
      }

      const response = await fetch('http://localhost:5000/api/liked-songs/add-playlist', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          spotifyPlaylistId: pageData.id
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success(`Added ${data.songsAdded} songs to liked songs!`);
        setShowMenu(false);
      } else {
        toast.error(data.message || 'Failed to add songs');
      }
    } catch (error) {
      console.error('Error adding songs:', error);
      toast.error('Failed to add songs to liked songs');
    }
  };

  // Toggle like status for individual song
  const toggleLikeSong = async (track) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login to save songs');
        return;
      }

      const isLiked = likedSongs.has(track.id);
      
      if (isLiked) {
        // Remove from liked songs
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
        // Add to liked songs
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
            album: track.album?.name || pageData?.name || '',
            image: track.album?.images?.[0]?.url || pageData?.images?.[0]?.url || '',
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

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setShowMenu(false);
    if (showMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showMenu]);

  if (isLoading) {
    return (
      <Layout firstName={firstName}>
        <div className="flex items-center justify-center py-32">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-b-transparent"></div>
        </div>
      </Layout>
    );
  }

  if (!pageData) {
    return (
      <Layout firstName={firstName}>
        <div className="flex items-center justify-center py-32">
          <div className="text-center">
            <h3 className="text-xl font-semibold text-white mb-2">Content not found</h3>
            <p className="text-slate-400">Could not load the requested {isAlbum ? 'album' : 'playlist'}.</p>
          </div>
        </div>
      </Layout>
    );
  }

  const imageUrl = pageData.images?.[0]?.url;
  const pageName = pageData.name;
  const pageOwner = isAlbum ? pageData.artists?.[0]?.name : pageData.owner?.display_name;
  const totalTracks = pageData.tracks.total;

  return (
    <Layout firstName={firstName}>
      <div className="p-6 space-y-6">
        {/* Back Button */}
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back</span>
        </button>

        {/* Header */}
        <div className="flex items-center gap-6 mb-8">
          <div className="w-60 h-60 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-2xl overflow-hidden">
            {imageUrl ? (
              <img src={imageUrl} alt={pageName} className="w-full h-full object-cover" />
            ) : (
              <div className="text-6xl text-white">🎵</div>
            )}
          </div>
          <div>
            <p className="text-sm text-slate-400 mb-2 uppercase tracking-wider font-semibold">
              {isAlbum ? 'Album' : 'Playlist'}
            </p>
            <h1 className="text-5xl font-bold text-white mb-4 line-clamp-2">{pageName}</h1>
            <p className="text-slate-300 mb-4">
              By <span className="font-semibold">{pageOwner}</span> • {totalTracks} songs
            </p>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => tracks.length > 0 && handlePlayTrack(tracks[0], 0)}
                className="w-14 h-14 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center transition-all hover:scale-105 shadow-lg"
              >
                <Play className="w-6 h-6 text-white ml-1" fill="currentColor" />
              </button>
              <div className="relative">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(!showMenu);
                  }}
                  className="p-3 text-slate-400 hover:text-white transition-colors"
                >
                  <MoreHorizontal className="w-6 h-6" />
                </button>
                {showMenu && (
                  <div className="absolute top-12 right-0 bg-slate-800 border border-slate-700 rounded-lg shadow-lg z-50 min-w-48">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        savePlaylistToLibrary();
                      }}
                      className="w-full text-left px-4 py-3 text-white hover:bg-slate-700 transition-colors flex items-center gap-3"
                    >
                      <Plus className="w-4 h-4" />
                      Save to My Playlists
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addAllSongsToLiked();
                      }}
                      className="w-full text-left px-4 py-3 text-white hover:bg-slate-700 transition-colors flex items-center gap-3"
                    >
                      <Heart className="w-4 h-4" />
                      Add All to Liked Songs
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Track List */}
        <div className="bg-card-gradient backdrop-blur-sm border border-slate-700/30 rounded-xl overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 px-6 py-3 text-sm text-slate-400 border-b border-slate-700/30">
            <div className="col-span-1">#</div>
            <div className="col-span-6">Title</div>
            <div className="col-span-3">Album</div>
            <div className="col-span-2 text-center">
              <Clock className="w-4 h-4 mx-auto" />
            </div>
          </div>

          {/* Tracks */}
          <div className="divide-y divide-slate-700/30">
            {tracks.map((track, index) => (
              <div
                key={track.id + '-' + index}
                className="grid grid-cols-12 gap-4 px-6 py-3 hover:bg-slate-800/30 transition-colors group cursor-pointer"
                onClick={() => handlePlayTrack(track, index)}
              >
                <div className="col-span-1 flex items-center">
                  <span className="text-slate-400 group-hover:hidden">{index + 1}</span>
                  <Play className="w-4 h-4 text-white hidden group-hover:block" />
                </div>
                
                <div className="col-span-6 flex items-center gap-3">
                  <img 
                    src={!isAlbum && track.album?.images?.[0]?.url ? track.album.images[0].url : imageUrl || '/api/placeholder/50/50'} 
                    alt={track.name}
                    className="w-12 h-12 rounded object-cover"
                  />
                  <div>
                    <p className="text-white font-medium line-clamp-1">{track.name}</p>
                    <p className="text-slate-400 text-sm line-clamp-1">
                      {track.artists?.map(artist => artist.name).join(', ')}
                    </p>
                  </div>
                </div>
                
                <div className="col-span-3 flex items-center">
                  <p className="text-slate-400 text-sm line-clamp-1">
                    {isAlbum ? pageName : track.album?.name || 'Unknown Album'}
                  </p>
                </div>
                
                <div className="col-span-2 flex items-center justify-center gap-4">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLikeSong(track);
                    }}
                    className={`p-1 transition-colors ${
                      likedSongs.has(track.id)
                        ? 'text-red-500 hover:text-red-400'
                        : 'text-slate-400 hover:text-red-500'
                    }`}
                  >
                    <Heart 
                      className="w-4 h-4" 
                      fill={likedSongs.has(track.id) ? 'currentColor' : 'none'}
                    />
                  </button>
                  <span className="text-slate-400 text-sm">
                    {track.duration_ms ? Math.floor(track.duration_ms / 60000) + ':' + String(Math.floor((track.duration_ms % 60000) / 1000)).padStart(2, '0') : '3:00'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PlaylistPage;