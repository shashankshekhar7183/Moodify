import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { useMusicPlayer } from '../contexts/MusicPlayerContext';
import { Play, ArrowLeft, Heart, MoreHorizontal } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ArtistPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { playTrack } = useMusicPlayer();

  const [artistData, setArtistData] = useState(null);
  const [topTracks, setTopTracks] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [firstName, setFirstName] = useState('');
  const [likedSongs, setLikedSongs] = useState(new Set());

  useEffect(() => {
    const userFirstName = localStorage.getItem('firstName');
    setFirstName(userFirstName || '');
    fetchArtistData();
    fetchLikedSongs();
  }, [id]);

  const fetchArtistData = async () => {
    setIsLoading(true);
    try {
      // Fetch artist info
      const artistResponse = await fetch(`http://localhost:5000/api/spotify/artist/${id}`);
      const artist = await artistResponse.json();
      setArtistData(artist);

      // Fetch top tracks
      const tracksResponse = await fetch(`http://localhost:5000/api/spotify/artist/${id}/top-tracks`);
      const tracks = await tracksResponse.json();
      setTopTracks(tracks || []);

      // Fetch albums
      const albumsResponse = await fetch(`http://localhost:5000/api/spotify/artist/${id}/albums`);
      const albumsData = await albumsResponse.json();
      setAlbums(albumsData || []);

    } catch (error) {
      console.error('Error fetching artist data:', error);
      toast.error('Failed to load artist data');
    } finally {
      setIsLoading(false);
    }
  };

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
            artist: track.artists?.map(a => a.name).join(', ') || artistData?.name || 'Unknown Artist',
            album: track.album?.name || '',
            image: track.album?.images?.[0]?.url || artistData?.images?.[0]?.url || '',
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

  const handlePlayTrack = (track, index) => {
    playTrack(track, topTracks, index);
  };

  if (isLoading) {
    return (
      <Layout firstName={firstName}>
        <div className="flex items-center justify-center py-32">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-b-transparent"></div>
        </div>
      </Layout>
    );
  }

  if (!artistData) {
    return (
      <Layout firstName={firstName}>
        <div className="flex items-center justify-center py-32">
          <div className="text-center">
            <h3 className="text-xl font-semibold text-white mb-2">Artist not found</h3>
            <p className="text-slate-400">Could not load the requested artist.</p>
          </div>
        </div>
      </Layout>
    );
  }

  const imageUrl = artistData.images?.[0]?.url;
  const followers = artistData.followers?.total || 0;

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

        {/* Artist Header */}
        <div className="flex items-center gap-6 mb-8">
          <div className="w-60 h-60 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-2xl overflow-hidden">
            {imageUrl ? (
              <img src={imageUrl} alt={artistData.name} className="w-full h-full object-cover" />
            ) : (
              <div className="text-6xl text-white">🎤</div>
            )}
          </div>
          <div>
            <p className="text-sm text-slate-400 mb-2 uppercase tracking-wider font-semibold">
              Artist
            </p>
            <h1 className="text-5xl font-bold text-white mb-4">{artistData.name}</h1>
            <p className="text-slate-300 mb-4">
              {followers.toLocaleString()} followers
            </p>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => topTracks.length > 0 && handlePlayTrack(topTracks[0], 0)}
                className="w-14 h-14 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center transition-all hover:scale-105 shadow-lg"
              >
                <Play className="w-6 h-6 text-white ml-1" fill="currentColor" />
              </button>
              <button className="p-3 text-slate-400 hover:text-white transition-colors">
                <MoreHorizontal className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Top Tracks */}
        {topTracks.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">Popular</h2>
            <div className="space-y-2">
              {topTracks.slice(0, 5).map((track, index) => (
                <div
                  key={track.id}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-slate-800/30 transition-colors group cursor-pointer"
                  onClick={() => handlePlayTrack(track, index)}
                >
                  <span className="text-slate-400 w-4 text-center group-hover:hidden">{index + 1}</span>
                  <Play className="w-4 h-4 text-white hidden group-hover:block" />
                  
                  <img 
                    src={track.album?.images?.[0]?.url || imageUrl || '/api/placeholder/50/50'} 
                    alt={track.name}
                    className="w-12 h-12 rounded object-cover"
                  />
                  
                  <div className="flex-1">
                    <p className="text-white font-medium">{track.name}</p>
                    <p className="text-slate-400 text-sm">{track.album?.name}</p>
                  </div>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLikeSong(track);
                    }}
                    className={`p-2 transition-colors ${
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
              ))}
            </div>
          </div>
        )}

        {/* Albums */}
        {albums.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-4">Albums</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
              {albums.slice(0, 12).map((album) => (
                <div
                  key={album.id}
                  className="bg-card-gradient rounded-xl p-4 cursor-pointer hover-lift group transition-all duration-300"
                  onClick={() => navigate(`/album/${album.id}`)}
                >
                  <img
                    src={album.images?.[0]?.url || '/api/placeholder/150/150'}
                    alt={album.name}
                    className="w-full aspect-square object-cover rounded-lg mb-3 group-hover:scale-105 transition-transform shadow-lg"
                  />
                  <div className="text-center">
                    <p className="text-white text-sm font-medium line-clamp-2 mb-1">
                      {album.name}
                    </p>
                    <p className="text-slate-400 text-xs">
                      {new Date(album.release_date).getFullYear()}
                    </p>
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

export default ArtistPage;