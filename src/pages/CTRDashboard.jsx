import React, { useState } from 'react';
import { Activity, Lightbulb, Network, BrainCircuit } from 'lucide-react';
import Modal from './components/Modal';

const MOCK_LOGS = [
  { id: 1, time: '10:02:14', event: 'SESSION_START', details: 'User opened Zomato App' },
  { id: 2, time: '10:02:20', event: 'SEARCH_QUERY', details: 'Typed "Biryani near me"' },
  { id: 3, time: '10:02:45', event: 'FILTER_APPLIED', details: 'Rating: 4.0+, Sort: Delivery Time' },
  { id: 4, time: '10:03:10', event: 'RESTAURANT_CLICK', details: 'Clicked "Behrouz Biryani"' },
];

export default function CTRDashboard() {
  const [selectedSession, setSelectedSession] = useState('session_1042');
  const [activeModal, setActiveModal] = useState(null);

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Top Toolbar */}
      <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-100">
        <div className="flex items-center space-x-4">
          <label className="font-semibold text-gray-700">Select Session:</label>
          <select 
            value={selectedSession}
            onChange={(e) => setSelectedSession(e.target.value)}
            className="border-gray-300 rounded-md border p-2 focus:ring-[#E23744] focus:border-[#E23744]"
          >
            <option value="session_1042">Session #1042 (User: U_883)</option>
            <option value="session_1043">Session #1043 (User: U_912)</option>
          </select>
        </div>
        
        <div className="flex space-x-3">
          <button onClick={() => setActiveModal('viz')} className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 font-medium transition">
            <Network className="w-4 h-4" /> <span>Visualization</span>
          </button>
          <button onClick={() => setActiveModal('insights')} className="flex items-center space-x-2 px-4 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 font-medium transition">
            <Lightbulb className="w-4 h-4" /> <span>Insights</span>
          </button>
          <button onClick={() => setActiveModal('suggestions')} className="flex items-center space-x-2 px-4 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 font-medium transition">
            <Activity className="w-4 h-4" /> <span>Suggestions</span>
          </button>
        </div>
      </div>

      {/* Split Panels */}
      <div className="flex flex-1 gap-4 overflow-hidden h-[calc(100vh-180px)]">
        <div className="w-1/2 bg-white rounded-lg shadow-sm border border-gray-100 flex flex-col">
          <div className="p-4 border-b bg-gray-50 rounded-t-lg">
            <h3 className="font-bold text-gray-700 flex items-center"><Activity className="w-5 h-5 mr-2" /> Actual Behavior Logs</h3>
          </div>
          <div className="p-4 overflow-y-auto flex-1 font-mono text-sm space-y-3">
            {MOCK_LOGS.map(log => (
              <div key={log.id} className="p-3 bg-gray-900 text-green-400 rounded-md shadow-inner">
                <span className="text-gray-400">[{log.time}]</span> 
                <span className="text-blue-300 ml-2 font-bold">{log.event}</span>
                <p className="mt-1 text-gray-300">{log.details}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="w-1/2 bg-white rounded-lg shadow-sm border border-gray-100 flex flex-col">
          <div className="p-4 border-b bg-gray-50 rounded-t-lg">
            <h3 className="font-bold text-gray-700 flex items-center"><BrainCircuit className="w-5 h-5 mr-2" /> AI Thought Reconstruction</h3>
          </div>
          <div className="p-6 overflow-y-auto flex-1 prose prose-sm max-w-none text-gray-700">
            <h2>Cognitive Analysis</h2>
            <p>Based on the user's interaction logs, the following thought process is reconstructed...</p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <Modal isOpen={activeModal === 'viz'} onClose={() => setActiveModal(null)} title="Behavior State Diagram">
        <p className="text-gray-500 text-center py-8">Interactive Network Diagram goes here...</p>
      </Modal>
      <Modal isOpen={activeModal === 'insights'} onClose={() => setActiveModal(null)} title="Session Insights">
        <div className="prose prose-blue max-w-none"><h3>Key Observations</h3><p>User is highly price sensitive.</p></div>
      </Modal>
      <Modal isOpen={activeModal === 'suggestions'} onClose={() => setActiveModal(null)} title="Suggestions">
        <div className="prose prose-green max-w-none"><h3>UX Improvements</h3><p>Upsell beverages at checkout.</p></div>
      </Modal>
    </div>
  );
}