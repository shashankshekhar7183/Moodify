import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { toast } from 'react-hot-toast';
import { Clock, Music, Play, TrendingUp, Calendar, Filter } from 'lucide-react';
import { useMusicPlayer } from '../contexts/MusicPlayerContext';

const History = () => {
  const [history, setHistory] = useState([]);
  const [suggestions, setSuggestions] = useState(null);
  const [selectedRange, setSelectedRange] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [firstName, setFirstName] = useState('');
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [genreRecommendations, setGenreRecommendations] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const navigate = useNavigate();
  const { playTrack } = useMusicPlayer();

  useEffect(() => {
    const userFirstName = localStorage.getItem('firstName');
    setFirstName(userFirstName || '');
    fetchHistory();
    fetchSuggestions();
  }, [selectedRange]);

  const fetchHistory = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login to view history');
        navigate('/');
        return;
      }

      const rangeParam = selectedRange === 'all' ? '' : `?range=${selectedRange}`;
      const response = await fetch(`http://localhost:5000/api/history${rangeParam}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 401) {
        toast.error('Please login to view history');
        navigate('/');
        return;
      }

      const data = await response.json();
      if (data.success) {
        setHistory(data.data || []);
      } else {
        toast.error(data.message || 'Failed to fetch history');
      }
    } catch (error) {
      console.error('Error fetching history:', error);
      toast.error('Failed to load history');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSuggestions = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('http://localhost:5000/api/history/suggest', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setSuggestions(data);
          // Auto-select first genre if available
          if (data.topEmotions && data.topEmotions.length > 0 && !selectedGenre) {
            handleGenreSelect(data.topEmotions[0]);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    }
  };

  const handleGenreSelect = async (emotionData) => {
    setSelectedGenre(emotionData);
    setLoadingRecommendations(true);
    setGenreRecommendations([]);

    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(
        `http://localhost:5000/api/history/suggest?emotion=${encodeURIComponent(emotionData.emotionKey)}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.recommendations) {
          setGenreRecommendations(data.recommendations);
        }
      }
    } catch (error) {
      console.error('Error fetching genre recommendations:', error);
      toast.error('Failed to load recommendations');
    } finally {
      setLoadingRecommendations(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getRangeLabel = () => {
    switch (selectedRange) {
      case 'today':
        return 'Today';
      case 'week':
        return 'Last Week';
      case 'month':
        return 'Last Month';
      default:
        return 'All Time';
    }
  };

  return (
    <Layout firstName={firstName}>
      <div className="p-6 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Your Listening History
            </h1>
            <p className="text-slate-400">
              Track your musical journey and discover patterns in your taste
            </p>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <TrendingUp className="w-5 h-5" />
            <span className="text-sm">{history.length} tracks played</span>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-slate-400">
            <Filter className="w-4 h-4" />
            <span className="text-sm font-medium">Filter by:</span>
          </div>
          <div className="flex gap-2">
            {['today', 'week', 'month', 'all'].map((range) => (
              <button
                key={range}
                onClick={() => setSelectedRange(range)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedRange === range
                    ? 'bg-accent-gradient text-white shadow-lg shadow-blue-500/25'
                    : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50 hover:text-white'
                }`}
              >
                {range === 'all'
                  ? 'All Time'
                  : range === 'week'
                  ? 'Last Week'
                  : range === 'month'
                  ? 'Last Month'
                  : 'Today'}
              </button>
            ))}
          </div>
        </div>

        {/* History List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-b-transparent"></div>
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-10 h-10 text-slate-500" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              No listening history
            </h3>
            <p className="text-slate-400">
              No history found for {getRangeLabel().toLowerCase()}
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {history.map((item, index) => (
              <div
                key={index}
                className="bg-card-gradient rounded-xl p-6 hover:bg-slate-800/50 transition-all duration-200 group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-white text-lg group-hover:text-purple-300 transition-colors">
                      {item.songName}
                    </h3>
                    <p className="text-slate-400 mt-1">{item.artist}</p>

                    <div className="flex flex-wrap gap-4 mt-3">
                      {item.emotion && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-500/20 text-blue-300 text-xs rounded-full">
                          <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                          {item.emotion}
                        </span>
                      )}
                      {item.genre && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-cyan-500/20 text-cyan-300 text-xs rounded-full">
                          <span className="w-2 h-2 bg-cyan-400 rounded-full"></span>
                          {item.genre}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-4 text-slate-500 text-sm">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(item.playedAt)}</span>
                    </div>
                  </div>
                  
                  <button className="p-3 bg-slate-700/50 hover:bg-blue-500/20 rounded-full transition-all opacity-0 group-hover:opacity-100">
                    <Play className="w-5 h-5 text-slate-400 group-hover:text-blue-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Emotion-Based Recommendations */}
        {suggestions && suggestions.topEmotions && suggestions.topEmotions.length > 0 && (
          <div className="bg-card-gradient backdrop-blur-sm border border-slate-700/30 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-accent-gradient rounded-lg flex items-center justify-center animate-pulse-glow">
                <Music className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">
                  Emotion-Based Recommendations
                </h2>
                <p className="text-slate-400 text-sm">
                  Discover music that matches your listening patterns
                </p>
              </div>
            </div>

            {/* Emotion Selection */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {suggestions.topEmotions.map((emotionData, index) => (
                <button
                  key={index}
                  onClick={() => handleGenreSelect(emotionData)}
                  className={`p-4 rounded-xl border transition-all duration-300 hover-lift ${
                    selectedGenre?.emotionKey === emotionData.emotionKey
                      ? 'bg-accent-gradient border-blue-500/50 text-white shadow-lg shadow-blue-500/25'
                      : 'bg-slate-700/30 border-slate-600/50 text-slate-300 hover:bg-slate-700/50 hover:border-slate-500/50'
                  }`}
                >
                  <div className="text-center">
                    <div className="text-3xl mb-2">{emotionData.emoji}</div>
                    <div className="font-semibold">{emotionData.emotion}</div>
                    <div className="text-sm opacity-75">{emotionData.genre}</div>
                  </div>
                </button>
              ))}
            </div>

            {/* Recommendations */}
            {selectedGenre && (
              <div className="border-t border-slate-700/50 pt-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl">{selectedGenre.emoji}</span>
                  <h3 className="text-lg font-semibold text-white">
                    {selectedGenre.genre} • {selectedGenre.emotion} mood
                  </h3>
                </div>

                {loadingRecommendations ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-4 border-purple-500 border-b-transparent"></div>
                  </div>
                ) : genreRecommendations.length > 0 ? (
                  <div className="grid gap-3 max-h-80 overflow-y-auto">
                    {genreRecommendations.map((song, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg hover:bg-slate-700/50 transition-all cursor-pointer group"
                        onClick={() => {
                          playTrack(song, genreRecommendations, i);
                          toast.success(`Playing: ${song.title || song.name}`);
                        }}
                      >
                        <div className="flex-1">
                          <p className="font-medium text-white group-hover:text-purple-300 transition-colors">
                            {song.title || song.name}
                          </p>
                          <p className="text-slate-400 text-sm">{song.artist}</p>
                          {song.genre && (
                            <span className="inline-block mt-1 px-2 py-1 bg-slate-600/50 text-slate-300 text-xs rounded">
                              {song.genre}
                            </span>
                          )}
                        </div>
                        <button className="p-2 bg-blue-500/20 hover:bg-blue-500/30 rounded-full opacity-0 group-hover:opacity-100 transition-all">
                          <Play className="w-4 h-4 text-blue-400" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-400">
                    <Music className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No recommendations available for this mood</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default History;
