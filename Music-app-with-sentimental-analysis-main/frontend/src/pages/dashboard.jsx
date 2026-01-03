import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import HeroSection from '../components/HeroSection';
import TopChart from '../components/TopChart';
import PopularArtists from '../components/PopularArtists';
import PopularAlbumsAndSingles from '../components/PopularAlbumsAndSingles';

export default function Dashboard() {
  const [topTracks, setTopTracks] = useState([]);
  const [popularArtists, setPopularArtists] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [firstName, setFirstName] = useState('');

  useEffect(() => {
    const userFirstName = localStorage.getItem('firstName');
    setFirstName(userFirstName || '');

    // Fetch Spotify data
    fetch('http://localhost:5000/api/spotify/top-tracks')
      .then(res => res.json())
      .then(data => setTopTracks(data))
      .catch(err => console.log('Error fetching tracks:', err));
      
    fetch('http://localhost:5000/api/spotify/popular-artists')
      .then(res => res.json())
      .then(data => setPopularArtists(data))
      .catch(err => console.log('Error fetching artists:', err));
      
    fetch('http://localhost:5000/api/spotify/albums')
      .then(res => res.json())
      .then(data => setAlbums(data))
      .catch(err => console.log('Error fetching albums:', err));
  }, []);

  return (
    <Layout firstName={firstName}>
      <HeroSection />
      <TopChart tracks={topTracks} />
      <PopularArtists artists={popularArtists} />
      <PopularAlbumsAndSingles albums={albums} />
    </Layout>
  );
}
