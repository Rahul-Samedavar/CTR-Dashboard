import React from 'react';
import { LayoutDashboard, BarChart3, BrainCircuit } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab }) {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-2">
            <div className="bg-[#E23744] p-2 rounded-lg">
              <BrainCircuit className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-gray-900">
              CTR System <span className="text-sm font-normal text-gray-500">| Zomato</span>
            </h1>
          </div>
          <nav className="flex space-x-4 items-center">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'dashboard' ? 'bg-red-50 text-[#E23744]' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              <LayoutDashboard className="w-4 h-4 mr-2" /> CTR Dashboard
            </button>
            <button 
              onClick={() => setActiveTab('aggregated')}
              className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'aggregated' ? 'bg-red-50 text-[#E23744]' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              <BarChart3 className="w-4 h-4 mr-2" /> Aggregated Data
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}