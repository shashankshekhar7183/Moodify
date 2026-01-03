import React, { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, X, Play, Loader, Music, Brain, Zap, Plus, Heart } from 'lucide-react';
import Layout from '../components/Layout';
import toast from 'react-hot-toast';
import * as faceapi from 'face-api.js';

const EmotionDetection = () => {
  const [firstName, setFirstName] = useState('');
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectedEmotion, setDetectedEmotion] = useState(null);
  const [topEmotions, setTopEmotions] = useState([]);
  const [suggestedPlaylist, setSuggestedPlaylist] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [stream, setStream] = useState(null);

  // Improved emotion to music genre mapping with multiple search terms
  const emotionToGenre = {
    happy: { 
      queries: ['upbeat pop hits', 'feel good music', 'happy dance', 'uplifting songs'], 
      mood: 'Happy', 
      emoji: '😊',
      genres: ['pop', 'dance', 'funk', 'reggae']
    },
    sad: { 
      queries: ['sad ballads', 'melancholy indie', 'emotional acoustic', 'heartbreak songs'], 
      mood: 'Sad', 
      emoji: '😢',
      genres: ['indie', 'acoustic', 'alternative', 'folk']
    },
    angry: { 
      queries: ['aggressive rock', 'metal hardcore', 'punk energy', 'intense rap'], 
      mood: 'Energetic', 
      emoji: '😠',
      genres: ['rock', 'metal', 'punk', 'hip-hop']
    },
    surprised: { 
      queries: ['upbeat electronic', 'energetic pop', 'party anthems', 'dance hits'], 
      mood: 'Exciting', 
      emoji: '😲',
      genres: ['electronic', 'pop', 'dance', 'house']
    },
    fearful: { 
      queries: ['ambient calm', 'peaceful instrumental', 'relaxing classical', 'meditation music'], 
      mood: 'Calm', 
      emoji: '😨',
      genres: ['ambient', 'classical', 'new age', 'instrumental']
    },
    disgusted: { 
      queries: ['alternative rock', 'indie grunge', 'experimental music', 'underground hip hop'], 
      mood: 'Alternative', 
      emoji: '🤢',
      genres: ['alternative', 'grunge', 'experimental', 'indie']
    },
    neutral: { 
      queries: ['chill pop', 'lo-fi hip hop', 'indie folk', 'mellow rock'], 
      mood: 'Chill', 
      emoji: '😐',
      genres: ['indie', 'lo-fi', 'folk', 'chill']
    },
  };

  // Load face-api models
  useEffect(() => {
    const userFirstName = localStorage.getItem('firstName');
    setFirstName(userFirstName || '');
    
    const loadModels = async () => {
      try {
        setIsLoading(true);
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';
        
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        ]);
        
        setModelsLoaded(true);
        setIsLoading(false);
        toast.success('Emotion detection ready!');
      } catch (error) {
        console.error('Error loading models from CDN:', error);
        try {
          const LOCAL_MODEL_URL = '/models';
          await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri(LOCAL_MODEL_URL),
            faceapi.nets.faceLandmark68Net.loadFromUri(LOCAL_MODEL_URL),
            faceapi.nets.faceRecognitionNet.loadFromUri(LOCAL_MODEL_URL),
            faceapi.nets.faceExpressionNet.loadFromUri(LOCAL_MODEL_URL),
          ]);
          setModelsLoaded(true);
          setIsLoading(false);
          toast.success('Emotion detection ready!');
        } catch (localError) {
          console.error('Error loading local models:', localError);
          toast.error('Failed to load emotion detection models. Please check your internet connection.');
          setIsLoading(false);
        }
      }
    };

    loadModels();
  }, []);

  // Start webcam
  const startWebcam = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error('Error accessing webcam:', error);
      toast.error('Unable to access webcam. Please check permissions.');
    }
  };

  // Stop webcam
  const stopWebcam = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsDetecting(false);
    setDetectedEmotion(null);
    setTopEmotions([]);
    setSuggestedPlaylist(null);
  };

  // Detect emotion
  const detectEmotion = async () => {
    if (!modelsLoaded || !videoRef.current) {
      toast.error('Models not loaded yet');
      return;
    }

    setIsDetecting(true);
    toast.loading('Detecting your emotion...', { id: 'detection-toast' });

    const detection = await faceapi
      .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceExpressions();

    if (detection) {
      const expressions = detection.expressions;
      const sortedEmotions = Object.entries(expressions)
        .map(([emotion, confidence]) => ({ emotion, confidence }))
        .sort((a, b) => b.confidence - a.confidence);
      
      const primaryEmotion = sortedEmotions[0].emotion;
      
      setTopEmotions(sortedEmotions.slice(0, 3));
      setDetectedEmotion(primaryEmotion);
      
      // Store emotion in localStorage for play history tracking
      localStorage.setItem('currentEmotion', primaryEmotion);
      
      toast.success(`Detected: ${primaryEmotion.charAt(0).toUpperCase() + primaryEmotion.slice(1)}`, { id: 'detection-toast' });
      
      await suggestPlaylistByEmotion(primaryEmotion);
    } else {
      toast.error('No face detected. Please position yourself in front of the camera.', { id: 'detection-toast' });
      setTopEmotions([]);
      setSuggestedPlaylist(null);
    }
    
    setIsDetecting(false);
  };

  // Improved playlist suggestion with multiple queries and better matching
  const suggestPlaylistByEmotion = async (emotion) => {
    try {
      const genreInfo = emotionToGenre[emotion] || emotionToGenre.neutral;
      
      toast.loading(`Finding a ${genreInfo.mood} playlist for you...`, { id: 'playlist-toast' });
      
      // Try multiple search queries for better results
      let allPlaylists = [];
      
      for (const query of genreInfo.queries) {
        try {
          const response = await fetch(
            `http://localhost:5000/api/spotify/search-playlists?q=${encodeURIComponent(query)}&limit=10`
          );
          
          if (response.ok) {
            const playlists = await response.json();
            if (Array.isArray(playlists) && playlists.length > 0) {
              // Filter out null/invalid playlists
              const validPlaylists = playlists.filter(playlist => 
                playlist && playlist.id && playlist.name
              );
              allPlaylists = [...allPlaylists, ...validPlaylists];
            }
          }
        } catch (queryError) {
          console.warn(`Query failed: ${query}`, queryError);
        }
      }
      
      // Fallback to simple search if no results
      if (allPlaylists.length === 0) {
        try {
          const fallbackQuery = `${emotion} music`;
          const response = await fetch(
            `http://localhost:5000/api/spotify/search-playlists?q=${encodeURIComponent(fallbackQuery)}&limit=20`
          );
          
          if (response.ok) {
            const playlists = await response.json();
            if (Array.isArray(playlists) && playlists.length > 0) {
              const validPlaylists = playlists.filter(playlist => 
                playlist && playlist.id && playlist.name
              );
              allPlaylists = validPlaylists;
            }
          }
        } catch (fallbackError) {
          console.warn('Fallback search failed:', fallbackError);
        }
      }
      
      if (allPlaylists.length > 0) {
        // Remove duplicates and select best match
        const uniquePlaylists = allPlaylists.filter((playlist, index, self) => 
          playlist && playlist.id && index === self.findIndex(p => p && p.id === playlist.id)
        );
        
        if (uniquePlaylists.length > 0) {
          // Prefer playlists with higher follower counts and better names
          const sortedPlaylists = uniquePlaylists.sort((a, b) => {
            const aScore = (a.followers?.total || 0) + (a.name && a.name.toLowerCase().includes(emotion) ? 1000 : 0);
            const bScore = (b.followers?.total || 0) + (b.name && b.name.toLowerCase().includes(emotion) ? 1000 : 0);
            return bScore - aScore;
          });
          
          const bestPlaylist = sortedPlaylists[0];
          setSuggestedPlaylist(bestPlaylist);
          
          toast.success(
            `Perfect match: "${bestPlaylist.name}"`,
            { id: 'playlist-toast', duration: 4000 }
          );
        } else {
          toast.error('No valid playlists found.', { id: 'playlist-toast' });
          setSuggestedPlaylist(null);
        }
      } else {
        toast.error('No playlists found for this emotion.', { id: 'playlist-toast' });
        setSuggestedPlaylist(null);
      }
    } catch (error) {
      console.error('Error fetching playlist:', error);
      toast.error(`Failed to fetch playlist: ${error.message}`, { id: 'playlist-toast' });
      setSuggestedPlaylist(null);
    }
  };

  // Save playlist to user's library
  const savePlaylistToLibrary = async () => {
    if (!suggestedPlaylist) return;
    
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
          spotifyPlaylistId: suggestedPlaylist.id,
          name: suggestedPlaylist.name,
          description: suggestedPlaylist.description || `${detectedEmotion} mood playlist`,
          coverImage: suggestedPlaylist.images?.[0]?.url,
          emotion: detectedEmotion
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Playlist saved to your library!');
      } else {
        toast.error(data.message || 'Failed to save playlist');
      }
    } catch (error) {
      console.error('Error saving playlist:', error);
      toast.error('Failed to save playlist');
    }
  };

  // Add all songs from playlist to liked songs
  const addPlaylistToLikedSongs = async () => {
    if (!suggestedPlaylist) return;
    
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
          spotifyPlaylistId: suggestedPlaylist.id
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success(`Added ${data.songsAdded} songs to liked songs!`);
      } else {
        toast.error(data.message || 'Failed to add songs');
      }
    } catch (error) {
      console.error('Error adding songs:', error);
      toast.error('Failed to add songs to liked songs');
    }
  };

  // Continuous detection effect (simplified)
  useEffect(() => {
    let interval = null;
    if (isDetecting && modelsLoaded && videoRef.current && stream) {
      interval = setInterval(async () => {
        const detection = await faceapi
          .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
          .withFaceExpressions();
        if (detection) {
          const primaryEmotion = Object.keys(detection.expressions).reduce((a, b) =>
            detection.expressions[a] > detection.expressions[b] ? a : b
          );
          setDetectedEmotion(primaryEmotion);
          // Update stored emotion
          localStorage.setItem('currentEmotion', primaryEmotion);
        }
      }, 3000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isDetecting, modelsLoaded, stream]);

  useEffect(() => {
    return () => stopWebcam();
  }, []);

  return (
    <Layout firstName={firstName}>
      <div className="p-6 space-y-6 pb-32">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-accent-gradient rounded-xl flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white">Emotion Detection</h1>
          </div>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Let AI analyze your emotions and discover music that perfectly matches your mood
          </p>
        </div>

        {!modelsLoaded && (
          <div className="bg-card-gradient backdrop-blur-sm border border-slate-700/30 rounded-xl p-12 text-center">
            <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Loader className="w-8 h-8 animate-spin text-blue-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Initializing AI Models</h3>
            <p className="text-slate-400">Loading emotion detection capabilities...</p>
          </div>
        )}

        {modelsLoaded && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Camera Section */}
            <div className="bg-card-gradient backdrop-blur-sm border border-slate-700/30 rounded-xl p-4">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-3">
                  <Camera className="w-5 h-5 text-blue-400" />
                  <h2 className="text-lg font-semibold text-white">Live Camera Feed</h2>
                </div>
                {stream && (
                  <button 
                    onClick={stopWebcam} 
                    className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all"
                  >
                    <X size={20} />
                  </button>
                )}
              </div>
              
              <div className="relative bg-slate-900 rounded-xl overflow-hidden mb-4 aspect-video">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  muted 
                  playsInline 
                  className="w-full h-full object-cover" 
                />
                <canvas 
                  ref={canvasRef} 
                  className="absolute top-0 left-0 w-full h-full pointer-events-none" 
                />
                {!stream && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <Camera className="w-12 h-12 text-slate-600 mx-auto mb-2" />
                      <p className="text-slate-400 text-sm">Camera not active</p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="space-y-3">
                {!stream ? (
                  <button 
                    onClick={startWebcam} 
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white py-3 px-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-green-500/25"
                  >
                    <Camera size={18} /> 
                    Start Camera
                  </button>
                ) : (
                  <button 
                    onClick={detectEmotion} 
                    disabled={isDetecting} 
                    className="w-full bg-accent-gradient hover:shadow-lg hover:shadow-blue-500/25 text-white py-3 px-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isDetecting ? (
                      <>
                        <Loader className="w-5 h-5 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Zap size={18} />
                        Detect Emotion & Get Music
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Results Section */}
            <div className="bg-card-gradient backdrop-blur-sm border border-slate-700/30 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-4">
                <Brain className="w-5 h-5 text-blue-400" />
                <h2 className="text-lg font-semibold text-white">Analysis Results</h2>
              </div>
              
              {topEmotions.length > 0 ? (
                <div className="space-y-6">
                  {/* Emotion Analysis */}
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Detected Emotions</h3>
                    <div className="space-y-4">
                      {topEmotions.map(({ emotion, confidence }) => (
                        <div key={emotion} className="bg-slate-700/30 rounded-lg p-4">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-2xl">{emotionToGenre[emotion]?.emoji || '😐'}</span>
                            <div className="flex-1">
                              <div className="flex justify-between items-center">
                                <span className="font-medium text-white capitalize">{emotion}</span>
                                <span className="text-sm font-semibold text-blue-300">
                                  {(confidence * 100).toFixed(1)}%
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="w-full bg-slate-600 rounded-full h-2">
                            <div 
                              className="bg-accent-gradient h-2 rounded-full transition-all duration-500" 
                              style={{ width: `${confidence * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Suggested Playlist */}
                  {suggestedPlaylist && (
                    <div className="border-t border-slate-700/50 pt-6">
                      <h3 className="text-lg font-semibold text-white mb-4">Recommended Playlist</h3>
                      <div className="bg-slate-700/30 rounded-lg p-4">
                        <div className="flex gap-4">
                          <img 
                            src={suggestedPlaylist.images?.[0]?.url} 
                            alt={suggestedPlaylist.name} 
                            className="w-20 h-20 rounded-lg object-cover flex-shrink-0" 
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-white text-lg mb-1 truncate">
                              {suggestedPlaylist.name}
                            </h4>
                            <p 
                              className="text-slate-400 text-sm mb-4 line-clamp-2" 
                              dangerouslySetInnerHTML={{ __html: suggestedPlaylist.description }}
                            ></p>
                            <Link 
                              to={`/playlist/${suggestedPlaylist.id}`} 
                              className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                            >
                              <Play className="w-4 h-4" />
                              Open Playlist
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-16">
                  <div className="w-20 h-20 bg-slate-700/30 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Music className="w-10 h-10 text-slate-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">Ready to Analyze</h3>
                  <p className="text-slate-400">
                    Start your camera and detect emotions to get personalized music recommendations
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default EmotionDetection;

