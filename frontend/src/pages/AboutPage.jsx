import React from 'react';
import { Link } from 'react-router-dom';
import { FiHexagon, FiUsers, FiMessageCircle, FiBriefcase } from 'react-icons/fi';

const AboutPage = () => {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white py-20">
        <div className="max-w-6xl mx-auto px-8 text-center">
          <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <FiHexagon size={48} className="text-white" />
          </div>
          <h1 className="text-5xl font-bold mb-4">About CHEBKA</h1>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto">
            Connecting freelancers and clients in a seamless, professional ecosystem
          </p>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-6xl mx-auto px-8 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <FiUsers size={28} className="text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Companies</h3>
            <p className="text-slate-600">
              Discover and connect with verified companies looking for talent
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <FiMessageCircle size={28} className="text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Real-time Chat</h3>
            <p className="text-slate-600">
              Communicate instantly with voice, video, and messaging
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <FiBriefcase size={28} className="text-purple-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Projects</h3>
            <p className="text-slate-600">
              Find and manage projects with powerful collaboration tools
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-6xl mx-auto px-8 pb-16">
        <div className="bg-slate-900 rounded-3xl p-12 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to get started?</h2>
          <p className="text-slate-400 mb-8 max-w-xl mx-auto">
            Join thousands of freelancers and companies already using CHEBKA
          </p>
          <Link
            to="/"
            className="inline-block px-8 py-3 bg-blue-600 text-white font-medium rounded-full hover:bg-blue-700 transition"
          >
            Sign In / Join
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
