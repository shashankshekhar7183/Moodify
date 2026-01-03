import React from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Player from './Player';
import { Toaster } from 'react-hot-toast';

const Layout = ({ children, firstName, showPlayer = true }) => {
  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <Navbar firstName={firstName} />
        <div className="flex-1 overflow-y-auto bg-slate-900/50">
          {children}
        </div>
      </main>
      {showPlayer && <Player />}
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(15, 23, 42, 0.95)',
            color: '#f1f5f9',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            backdropFilter: 'blur(12px)',
            borderRadius: '12px',
          },
        }}
      />
    </div>
  );
};

export default Layout;