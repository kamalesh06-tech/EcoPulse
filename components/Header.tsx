
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-5xl">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-green-200">
            <i className="fas fa-city"></i>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">EcoPulse</h1>
            <p className="text-[10px] uppercase font-bold text-green-600 tracking-widest leading-none">Municipality</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center bg-gray-100 px-3 py-1.5 rounded-full border border-gray-200">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
            <span className="text-xs font-semibold text-gray-600 uppercase">Resident Portal</span>
          </div>
          <button className="w-10 h-10 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors">
            <i className="fas fa-user-circle text-lg"></i>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
