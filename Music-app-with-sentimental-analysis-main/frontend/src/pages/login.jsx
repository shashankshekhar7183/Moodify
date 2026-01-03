import {React,useState} from "react";
import image from "../assets/image.png";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEnvelope } from "@fortawesome/free-solid-svg-icons";
import { faLock } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from 'react-hot-toast';

const login = () => {

  const [ email, setEmail ] = useState('')
  const [ password, setPassword ] = useState('')

  const navigate = useNavigate();

  function submitHandler(e) {
    e.preventDefault();
    
    const loadingToast = toast.loading('Logging in...');
    
    fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
      .then(res => res.json())
      .then(data => {
        toast.dismiss(loadingToast);
        if (data.success) {
          toast.success('Login successful!');
          localStorage.setItem('token', data.token);
          localStorage.setItem('firstName', data.firstName || '');
          navigate('/dashboard');
        } else {
          toast.error(data.message || 'Login failed');
        }
      })//music
      .catch(() => {
        toast.dismiss(loadingToast);
        toast.error('Login failed. Server error.');
      });

      setEmail('');
      setPassword('');
  }

  return (
    <div className="flex flex-col lg:flex-row justify-between min-h-screen">
      <div className="flex flex-col justify-center items-center w-full lg:w-3/5 h-64 lg:h-screen bg-gray-100 p-4">
        <img src={image} alt="Spotify Logo" className="w-full h-full object-contain" />
      </div>
      <div className="flex flex-col justify-center items-center w-full lg:w-2/5 h-auto lg:h-screen bg-white p-4 sm:p-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-4">Emotion Melody</h1>
        <p className="font-semibold mb-5 text-center">Connect your emotions with music</p>

        <form onSubmit={(e)=>{submitHandler(e)}} className="w-full max-w-sm">
          <div className="flex flex-col">
            <label htmlFor="email" className="mb-1 font-medium">Email Address</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                <FontAwesomeIcon icon={faEnvelope} />
              </span>
              <input
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                id="email"
                className="pl-10 pr-4 py-2 border-2 border-gray-300 rounded w-full focus:outline-none focus:border-blue-500"
                placeholder="Enter your Email"
              />
            </div>
          </div>
          <div className="flex flex-col mt-4">
            <label htmlFor="password" className="mb-1 font-medium">Password</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                <FontAwesomeIcon icon={faLock} />
              </span>
              <input
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                id="password"
                className="pl-10 pr-4 py-2 border-2 border-gray-300 rounded w-full focus:outline-none focus:border-blue-500"
                placeholder="Enter your Password"
              />
            </div>
          </div>
          <button
            type="submit"
            className="mt-4 bg-slate-600 text-white p-2 rounded w-full hover:bg-slate-700 transition-colors"
          >
            Login
          </button>
        </form>

        <p className="mt-4 text-center">
          Don't have an account?{" "}
          <Link to="/signup" className="text-blue-500 hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
      <Toaster position="top-right" />
    </div>
  );
};

export default login;
