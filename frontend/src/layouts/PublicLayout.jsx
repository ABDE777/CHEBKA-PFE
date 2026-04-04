import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { FiHexagon } from 'react-icons/fi';
import { doLogin } from '../config/keycloak';

const PublicLayout = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Navbar */}
      <nav className="w-full h-20 bg-white shadow-sm border-b border-slate-200 flex items-center justify-between px-8 z-50 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center text-white shadow-md">
            <FiHexagon size={24} className="stroke-2" />
          </div>
          <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 tracking-tight">CHEBKA</span>
        </div>
        <div>
          <button 
            onClick={() => doLogin()} 
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-full shadow-md shadow-blue-500/20 transition-all hover:-translate-y-0.5"
          >
            Sign In / Join
          </button>
        </div>
      </nav>

      {/* Main Content Body */}
      <main className="flex-1 w-full bg-slate-50">
        <Outlet />
      </main>
    </div>
  );
};

export default PublicLayout;
