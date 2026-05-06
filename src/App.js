import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import mermaid from 'mermaid';
import { 
  LayoutDashboard, 
  BarChart3, 
  Activity, 
  Lightbulb, 
  Network, 
  X, 
  Star,
  BrainCircuit,
  Loader2,
  TerminalSquare,
  Sparkles
} from 'lucide-react';

// Updated API Base URL to your hosted backend
const API_BASE_URL = 'https://devbytes-og-zomato-backend.hf.space';

// --- REUSABLE MERMAID RENDERER ---
const MermaidRenderer = ({ chart }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'default',
      securityLevel: 'loose',
    });

    if (chart && containerRef.current) {
      try {
        const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
        mermaid.render(id, chart).then(({ svg }) => {
          if (containerRef.current) {
            containerRef.current.innerHTML = svg;
          }
        });
      } catch (error) {
        console.error('Mermaid rendering failed', error);
        if (containerRef.current) {
          containerRef.current.innerHTML = `<p class="text-red-500 text-sm">Failed to render diagram. Check Mermaid syntax.</p>`;
        }
      }
    }
  }, [chart]);

  return <div ref={containerRef} className="w-full flex justify-center overflow-x-auto py-4" />;
};

// --- REUSABLE MODAL COMPONENT ---
const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 backdrop-blur-sm transition-opacity">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col transform transition-all">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">{title}</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full transition">
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

export default function CTRSystem() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeModal, setActiveModal] = useState(null); 

  // --- SECTION 1 STATES ---
  const [sessionIds, setSessionIds] = useState([]);
  const [selectedSession, setSelectedSession] = useState('');
  const [sessionData, setSessionData] = useState({
    logs: [],
    report: "",
    insights: "",
    suggestions: "",
    state_flow: ""
  });
  const [loadingSession, setLoadingSession] = useState(false);

  // --- SECTION 2 STATES ---
  const [aggMode, setAggMode] = useState('insights');
  const [aggregatedInsights, setAggregatedInsights] = useState([]);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState('');
  const [reviews, setReviews] = useState([]);
  const [reviewFilter, setReviewFilter] = useState('few');
  const [loadingReviews, setLoadingReviews] = useState(false);
  
  // Correlation States
  const [correlationData, setCorrelationData] = useState(null);
  const [loadingCorrelation, setLoadingCorrelation] = useState(false);

  // --- EFFECTS & DATA FETCHING ---
  
  // Section 1: Fetch session IDs
  useEffect(() => {
    const fetchSessionList = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/sessionid_list`);
        const data = await res.json();
        setSessionIds(data.session_ids || []);
        if (data.session_ids?.length > 0 && !selectedSession) {
          setSelectedSession(data.session_ids[0]);
        }
      } catch (error) {
        console.error("Failed to fetch session IDs", error);
      }
    };
    fetchSessionList();
  }, []);

  // Section 1: Fetch session summary details
  useEffect(() => {
    if (selectedSession) {
      const fetchSessionData = async () => {
        setLoadingSession(true);
        try {
          const res = await fetch(`${API_BASE_URL}/session-summary?session_id=${selectedSession}`);
          const data = await res.json();
          setSessionData({
            logs: data.logs || [],
            report: data.report || "No analysis generated yet.",
            insights: data.insights || "No insights available.",
            suggestions: data.suggestions || "No suggestions available.",
            state_flow: data.state_flow || "No state flow available."
          });
        } catch (error) {
          console.error("Failed to fetch session summary", error);
        } finally {
          setLoadingSession(false);
        }
      };
      fetchSessionData();
    }
  }, [selectedSession]);

  // Section 2: Fetch aggregated insights
  useEffect(() => {
    if (activeTab === 'aggregated' && aggMode === 'insights' && aggregatedInsights.length === 0) {
      const fetchInsights = async () => {
        setLoadingInsights(true);
        try {
          const res = await fetch(`${API_BASE_URL}/few-insights`);
          const data = await res.json();
          setAggregatedInsights(data.selected_insights || []);
        } catch (error) {
          console.error("Failed to fetch aggregated insights");
        } finally {
          setLoadingInsights(false);
        }
      };
      fetchInsights();
    }
  }, [activeTab, aggMode]);

  // Section 2: Fetch restaurants list
  useEffect(() => {
    if (activeTab === 'aggregated' && aggMode === 'reviews' && restaurants.length === 0) {
      const fetchRestaurants = async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/restaurants`);
          const data = await res.json();
          setRestaurants(data.restaurants || []);
          if (data.restaurants?.length > 0 && !selectedRestaurantId) {
            setSelectedRestaurantId(data.restaurants[0].id);
          }
        } catch (error) {
          console.error("Failed to fetch restaurants");
        }
      };
      fetchRestaurants();
    }
  }, [activeTab, aggMode]);

  // Section 2: Fetch reviews (All vs Few)
  useEffect(() => {
    if (activeTab === 'aggregated' && aggMode === 'reviews' && selectedRestaurantId) {
      const fetchReviews = async () => {
        setLoadingReviews(true);
        setReviews([]); 
        try {
          const endpoint = reviewFilter === 'few' 
            ? `${API_BASE_URL}/restaurants/${selectedRestaurantId}/get-few-reviews` 
            : `${API_BASE_URL}/restaurants/${selectedRestaurantId}/reviews`;
          const res = await fetch(endpoint);
          const data = await res.json();
          setReviews(reviewFilter === 'few' ? data.selected_reviews || [] : data.reviews || []);
        } catch (error) {
          console.error("Failed to fetch reviews");
        } finally {
          setLoadingReviews(false);
        }
      };
      fetchReviews();
    }
  }, [selectedRestaurantId, reviewFilter]);

  // --- ACTIONS ---

  // Trigger Correlation Request
  const handleRunCorrelation = async () => {
    setActiveModal('correlation');
    setLoadingCorrelation(true);
    setCorrelationData(null);
    try {
      const res = await fetch(`${API_BASE_URL}/correlated-review-insights?restaurant_id=${selectedRestaurantId}`);
      if (!res.ok) throw new Error("API Failed");
      const data = await res.json();
      setCorrelationData(data);
    } catch (error) {
      console.error("Failed to fetch correlation", error);
      setCorrelationData({ error: "Failed to generate correlation analysis. Ensure backend is active." });
    } finally {
      setLoadingCorrelation(false);
    }
  };


  // --- RENDERERS ---
  const renderDashboard = () => (
    <div className="flex flex-col h-full space-y-4">
      <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-100">
        <div className="flex items-center space-x-4">
          <label className="font-semibold text-gray-700">Select Session:</label>
          <select 
            value={selectedSession}
            onChange={(e) => setSelectedSession(e.target.value)}
            className="border-gray-300 rounded-md border p-2 focus:ring-[#E23744] focus:border-[#E23744] min-w-[200px]"
          >
            {sessionIds.length === 0 && <option value="">Loading sessions...</option>}
            {sessionIds.map(id => (
              <option key={id} value={id}>Session ID: {id}</option>
            ))}
          </select>
        </div>
        
        <div className="flex space-x-3">
          <button onClick={() => setActiveModal('viz')} disabled={loadingSession} className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 font-medium transition disabled:opacity-50">
            <Network className="w-4 h-4" /> <span>Visualization</span>
          </button>
          <button onClick={() => setActiveModal('insights')} disabled={loadingSession} className="flex items-center space-x-2 px-4 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 font-medium transition disabled:opacity-50">
            <Lightbulb className="w-4 h-4" /> <span>Insights</span>
          </button>
          <button onClick={() => setActiveModal('suggestions')} disabled={loadingSession} className="flex items-center space-x-2 px-4 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 font-medium transition disabled:opacity-50">
            <Activity className="w-4 h-4" /> <span>Suggestions</span>
          </button>
        </div>
      </div>

      <div className="flex flex-1 gap-4 overflow-hidden h-[calc(100vh-180px)]">
        {/* Left Panel */}
        <div className="w-1/2 bg-[#1E1E1E] rounded-lg shadow-md border border-gray-800 flex flex-col">
          <div className="p-4 border-b border-gray-700 bg-[#2D2D2D] rounded-t-lg">
            <h3 className="font-bold text-gray-200 flex items-center"><TerminalSquare className="w-5 h-5 mr-2 text-green-400" /> User Behavior Logs</h3>
          </div>
          <div className="p-4 overflow-y-auto flex-1 font-mono text-sm space-y-2">
            {loadingSession ? (
              <div className="flex text-green-500 items-center"><Loader2 className="w-4 h-4 animate-spin mr-2"/> Extracting logs...</div>
            ) : sessionData.logs.length === 0 ? (
              <div className="text-gray-500">No logs found for this session.</div>
            ) : (
              sessionData.logs.map(logEntry => (
                <div key={logEntry.id} className="text-gray-300 border-b border-gray-800 pb-2 mb-2">
                  <span className="text-gray-500 mr-2">[{new Date(logEntry.timestamp).toLocaleTimeString()}]</span> 
                  <span className="text-green-400">{logEntry.log}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-1/2 bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col">
          <div className="p-4 border-b bg-gray-50 rounded-t-lg">
            <h3 className="font-bold text-gray-700 flex items-center"><BrainCircuit className="w-5 h-5 mr-2 text-[#E23744]" /> AI Thought Reconstruction</h3>
          </div>
          <div className="p-6 overflow-y-auto flex-1 prose prose-sm max-w-none text-gray-700">
            {loadingSession ? (
              <div className="flex text-gray-500 items-center"><Loader2 className="w-4 h-4 animate-spin mr-2"/> Reconstructing cognitive trace...</div>
            ) : (
              <ReactMarkdown rehypePlugins={[rehypeRaw]}>{sessionData.report}</ReactMarkdown>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderAggregated = () => (
    <div className="flex flex-col h-full space-y-4">
      <div className="flex justify-center mb-4">
        <div className="bg-white p-1 rounded-lg inline-flex shadow-sm border">
          <button onClick={() => setAggMode('insights')} className={`px-6 py-2 rounded-md font-medium transition ${aggMode === 'insights' ? 'bg-[#E23744] text-white shadow' : 'text-gray-500 hover:text-gray-700'}`}>
            Insights Mode
          </button>
          <button onClick={() => setAggMode('reviews')} className={`px-6 py-2 rounded-md font-medium transition ${aggMode === 'reviews' ? 'bg-[#E23744] text-white shadow' : 'text-gray-500 hover:text-gray-700'}`}>
            Review Mode
          </button>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-100 p-6 overflow-y-auto h-[calc(100vh-220px)]">
        {aggMode === 'insights' && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Aggregated Representative Insights</h3>
            {loadingInsights ? (
              <div className="flex justify-center items-center p-12 text-gray-500"><Loader2 className="w-8 h-8 animate-spin mr-2" /> Extracting insights...</div>
            ) : aggregatedInsights.length === 0 ? (
              <div className="text-gray-500 text-center p-8">No insights found. Check DB.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {aggregatedInsights.map((insight, idx) => (
                  <div key={idx} className="p-4 border rounded-lg bg-red-50 border-red-100 flex items-start">
                    <Lightbulb className="w-5 h-5 text-[#E23744] mt-1 mr-3 flex-shrink-0" />
                    <p className="text-gray-800 font-medium">{insight}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {aggMode === 'reviews' && (
          <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center pb-4 border-b gap-4">
              <div className="flex items-center space-x-4">
                <label className="font-semibold text-gray-700">Select Restaurant:</label>
                <select 
                  value={selectedRestaurantId}
                  onChange={(e) => setSelectedRestaurantId(e.target.value)}
                  className="border-gray-300 rounded-md border p-2 focus:ring-[#E23744]"
                >
                  <option value="" disabled>Select a restaurant...</option>
                  {restaurants.map(r => (
                    <option key={r.id} value={r.id}>{r.name} - {r.location}</option>
                  ))}
                </select>

                <div className="bg-gray-100 p-1 rounded-md ml-4 flex">
                  <button onClick={() => setReviewFilter('all')} className={`px-3 py-1 rounded text-sm font-medium transition ${reviewFilter === 'all' ? 'bg-white shadow text-gray-800' : 'text-gray-500'}`}>All Reviews</button>
                  <button onClick={() => setReviewFilter('few')} className={`px-3 py-1 rounded text-sm font-medium transition flex items-center ${reviewFilter === 'few' ? 'bg-white shadow text-[#E23744]' : 'text-gray-500'}`}><BrainCircuit className="w-3 h-3 mr-1" /> AI Representatives</button>
                </div>
              </div>
              <button 
                onClick={handleRunCorrelation}
                disabled={!selectedRestaurantId || reviews.length === 0}
                className="flex items-center space-x-2 px-4 py-2 bg-[#E23744] text-white rounded-lg hover:bg-red-700 font-medium transition shadow-sm disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" /> <span>Run Correlation Analysis</span>
              </button>
            </div>

            {loadingReviews ? (
              <div className="flex justify-center items-center p-12 text-gray-500"><Loader2 className="w-8 h-8 animate-spin mr-2" /> Fetching reviews...</div>
            ) : reviews.length === 0 ? (
              <div className="text-gray-500 text-center p-8">No reviews found.</div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {reviews.map(review => (
                  <div key={review.id} className="p-4 border border-gray-200 rounded-lg bg-white">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-800">{review.user_name}</span>
                        <span className="text-xs text-gray-400">{new Date(review.created_at).toLocaleDateString()}</span>
                      </div>
                      <div className="flex text-yellow-400 bg-yellow-50 px-2 py-1 rounded border border-yellow-100">
                        <span className="text-sm font-bold text-yellow-600 mr-1">{review.rating}.0</span>
                        <Star className="w-4 h-4 fill-current mt-0.5" />
                      </div>
                    </div>
                    <p className="text-gray-600 mt-2">{review.review}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-2">
              <div className="bg-[#E23744] p-2 rounded-lg"><BrainCircuit className="text-white w-6 h-6" /></div>
              <h1 className="text-xl font-bold text-gray-900">Cognitive Trace System <span className="text-sm font-normal text-gray-500">| Zomato</span></h1>
            </div>
            <nav className="flex space-x-4 items-center">
              <button onClick={() => setActiveTab('dashboard')} className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'dashboard' ? 'bg-red-50 text-[#E23744]' : 'text-gray-600 hover:bg-gray-50'}`}><LayoutDashboard className="w-4 h-4 mr-2" /> CTR Dashboard</button>
              <button onClick={() => setActiveTab('aggregated')} className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'aggregated' ? 'bg-red-50 text-[#E23744]' : 'text-gray-600 hover:bg-gray-50'}`}><BarChart3 className="w-4 h-4 mr-2" /> Aggregated Data</button>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'dashboard' ? renderDashboard() : renderAggregated()}
      </main>

      {/* MODALS */}
      <Modal isOpen={activeModal === 'viz'} onClose={() => setActiveModal(null)} title={<span><Network className="inline w-5 h-5 mr-2 text-blue-500"/> Behavior State Diagram</span>}>
        <div className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 min-h-[300px]">
           <div className="w-full text-left">
             <ReactMarkdown 
               rehypePlugins={[rehypeRaw]}
               components={{
                 code({node, inline, className, children, ...props}) {
                   const match = /language-(\w+)/.exec(className || '')
                   if (!inline && match && match[1] === 'mermaid') {
                     return <MermaidRenderer chart={String(children).replace(/\n$/, '')} />
                   }
                   return <code className={className} {...props}>{children}</code>
                 }
               }}
             >
                {sessionData.state_flow?.includes('```') 
                  ? sessionData.state_flow 
                  : `\`\`\`mermaid\n${sessionData.state_flow || 'graph TD;\n A[No Diagram Found] --> B[Generate Log First];'}\n\`\`\``}
             </ReactMarkdown>
           </div>
        </div>
      </Modal>

      <Modal isOpen={activeModal === 'insights'} onClose={() => setActiveModal(null)} title={<span><Lightbulb className="inline w-5 h-5 mr-2 text-purple-500"/> Session Insights</span>}>
        <div className="prose prose-purple max-w-none text-gray-700">
          <ReactMarkdown rehypePlugins={[rehypeRaw]}>{sessionData.insights}</ReactMarkdown>
        </div>
      </Modal>

      <Modal isOpen={activeModal === 'suggestions'} onClose={() => setActiveModal(null)} title={<span><Activity className="inline w-5 h-5 mr-2 text-green-500"/> System Suggestions</span>}>
        <div className="prose prose-green max-w-none text-gray-700">
          <ReactMarkdown rehypePlugins={[rehypeRaw]}>{sessionData.suggestions}</ReactMarkdown>
        </div>
      </Modal>

      {/* Correlation Modal Integrated with the New Endpoint */}
      <Modal isOpen={activeModal === 'correlation'} onClose={() => setActiveModal(null)} title={<span><BrainCircuit className="inline w-5 h-5 mr-2 text-[#E23744]"/> Correlation Analysis</span>}>
        <div className="prose prose-red max-w-none bg-red-50 p-6 rounded-lg border border-red-100 text-gray-700">
          
          {loadingCorrelation ? (
             <div className="flex flex-col items-center justify-center py-12 text-[#E23744]">
               <Loader2 className="w-10 h-10 animate-spin mb-4" />
               <p className="font-medium text-lg">AI is computing correlations...</p>
               <p className="text-sm text-red-400 mt-2">Processing behavioral insights against restaurant reviews.</p>
             </div>
          ) : correlationData?.error ? (
             <div className="text-red-600 p-4 bg-red-100 rounded-md border border-red-300">
                {correlationData.error}
             </div>
          ) : correlationData ? (
            <div>
              <div className="flex justify-between items-center mb-6 pb-2 border-b border-red-200">
                <h3 className="text-[#E23744] m-0">Findings for: {correlationData.restaurant_name}</h3>
                <div className="text-sm font-medium bg-white px-3 py-1 rounded shadow-sm text-gray-600 border border-red-100">
                  Reviews Analysed: {correlationData.reviews_considered} | Insights: {correlationData.insights_considered}
                </div>
              </div>
              
              {correlationData.correlation_points?.length > 0 ? (
                <ul className="space-y-3">
                  {correlationData.correlation_points.map((point, index) => (
                    <li key={index} className="flex items-start">
                      <Sparkles className="w-5 h-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-800 leading-relaxed">{point}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 italic">No significant correlations could be identified at this time.</p>
              )}
            </div>
          ) : null}

        </div>
      </Modal>
    </div>
  );
}