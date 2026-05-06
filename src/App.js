import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import mermaid from 'mermaid';
import { motion, AnimatePresence } from 'framer-motion';
import html2pdf from 'html2pdf.js';
import { 
  LayoutDashboard, BarChart3, Activity, Lightbulb, Network, 
  X, Star, BrainCircuit, Loader2, TerminalSquare, 
  Sparkles, Flame, Cpu, Download, FileText 
} from 'lucide-react';

const API_BASE_URL = 'https://devbytes-og-zomato-backend.hf.space';

// --- CUSTOM SCROLLBAR & OFFSCREEN PDF CSS ---
const customStyles = `
  ::-webkit-scrollbar { width: 8px; height: 8px; }
  ::-webkit-scrollbar-track { background: #0f172a; border-radius: 4px; }
  ::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
  ::-webkit-scrollbar-thumb:hover { background: #E23744; }
  .prose p, .prose li { color: #cbd5e1; }
  .prose strong { color: #f8fafc; }
  .prose h1, .prose h2, .prose h3 { color: #f8fafc; }
  
  /* Hides the PDF container from the screen but keeps it in the DOM for html2canvas */
  .pdf-offscreen {
    position: absolute;
    left: -9999px;
    top: 0;
    width: 800px;
    background: white;
    color: black;
  }
`;

// --- BULLETPROOF MERMAID RENDERER ---
const MermaidRenderer = ({ chart }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    mermaid.initialize({
      startOnLoad: false, theme: 'dark', securityLevel: 'loose', suppressErrorRendering: true, 
      themeVariables: { primaryColor: '#E23744', primaryTextColor: '#fff', lineColor: '#E23744' }
    });

    const renderChart = async () => {
      if (!chart || !containerRef.current) return;
      const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
      
      try {
        await mermaid.parse(chart);
        const { svg } = await mermaid.render(id, chart);
        if (isMounted && containerRef.current) containerRef.current.innerHTML = svg;
      } catch (error) {
        if (isMounted && containerRef.current) {
          containerRef.current.innerHTML = `
            <div class="flex items-center justify-center p-4 border border-red-500/30 bg-red-500/10 text-red-400 rounded-lg text-sm font-mono shadow-inner w-full">
              <span class="mr-2">⚠️</span> Neural blueprint syntax error. The AI generated invalid topology.
            </div>`;
        }
      } finally {
        const orphanedElement = document.getElementById(`d${id}`);
        if (orphanedElement) orphanedElement.remove();
        document.querySelectorAll('svg[id^="dmermaid-"]').forEach(el => el.remove());
        document.querySelectorAll('svg').forEach(el => { if (el.innerHTML.includes('Syntax error')) el.remove(); });
      }
    };
    renderChart();
    return () => { isMounted = false; };
  }, [chart]);

  return <div ref={containerRef} className="w-full flex justify-center overflow-x-auto py-4" />;
};

// --- ANIMATED MODAL COMPONENT ---
const Modal = ({ isOpen, onClose, title, children }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <motion.div initial={{ scale: 0.9, y: 20, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.9, y: 20, opacity: 0 }} transition={{ type: "spring", damping: 25, stiffness: 300 }} className="bg-slate-900 border border-slate-700/50 shadow-[0_0_50px_rgba(226,55,68,0.15)] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-slate-800 bg-slate-900/50">
              <h2 className="text-xl font-bold text-white flex items-center gap-3">{title}</h2>
              <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 overflow-y-auto bg-gradient-to-b from-slate-900 to-black">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default function CTRSystem() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeModal, setActiveModal] = useState(null); 

  // --- STATES ---
  const [sessionIds, setSessionIds] = useState([]);
  const [selectedSession, setSelectedSession] = useState('');
  const [sessionData, setSessionData] = useState({ logs: [], report: "", insights: "", suggestions: "", state_flow: "" });
  const [loadingSession, setLoadingSession] = useState(false);
  const [downloadingPDF, setDownloadingPDF] = useState(false);

  const [aggMode, setAggMode] = useState('insights');
  const [aggregatedInsights, setAggregatedInsights] = useState([]);
  const [loadingInsights, setLoadingInsights] = useState(false);
  
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState('');
  const [reviews, setReviews] = useState([]);
  const [reviewFilter, setReviewFilter] = useState('few');
  const [loadingReviews, setLoadingReviews] = useState(false);
  
  const [correlationData, setCorrelationData] = useState(null);
  const [loadingCorrelation, setLoadingCorrelation] = useState(false);

  const pdfContainerRef = useRef(null);

  // --- EFFECTS ---
  useEffect(() => {
    const fetchSessionList = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/sessionid_list`);
        const data = await res.json();
        setSessionIds(data.session_ids || []);
        if (data.session_ids?.length > 0) setSelectedSession(data.session_ids[0]);
      } catch (e) {}
    };
    fetchSessionList();
  }, []);

  useEffect(() => {
    if (selectedSession) {
      const fetchSessionData = async () => {
        setLoadingSession(true);
        try {
          const res = await fetch(`${API_BASE_URL}/session-summary?session_id=${selectedSession}`);
          const data = await res.json();
          setSessionData({
            logs: data.logs || [], report: data.report || "", insights: data.insights || "", suggestions: data.suggestions || "", state_flow: data.state_flow || ""
          });
        } catch (e) {} finally { setLoadingSession(false); }
      };
      fetchSessionData();
    }
  }, [selectedSession]);

  // (Skipping agg mode effects to save space, assuming they are identical to before)
  useEffect(() => {
    if (activeTab === 'aggregated' && aggMode === 'insights' && aggregatedInsights.length === 0) {
      const fetchInsights = async () => { setLoadingInsights(true); try { const res = await fetch(`${API_BASE_URL}/few-insights`); const data = await res.json(); setAggregatedInsights(data.selected_insights || []); } catch (e) {} finally { setLoadingInsights(false); } };
      fetchInsights();
    }
  }, [activeTab, aggMode]);

  useEffect(() => {
    if (activeTab === 'aggregated' && aggMode === 'reviews' && restaurants.length === 0) {
      const fetchRestaurants = async () => { try { const res = await fetch(`${API_BASE_URL}/restaurants`); const data = await res.json(); setRestaurants(data.restaurants || []); if (data.restaurants?.length > 0) setSelectedRestaurantId(data.restaurants[0].id); } catch (e) {} };
      fetchRestaurants();
    }
  }, [activeTab, aggMode]);

  useEffect(() => {
    if (activeTab === 'aggregated' && aggMode === 'reviews' && selectedRestaurantId) {
      const fetchReviews = async () => { setLoadingReviews(true); try { const endpoint = reviewFilter === 'few' ? `${API_BASE_URL}/restaurants/${selectedRestaurantId}/get-few-reviews` : `${API_BASE_URL}/restaurants/${selectedRestaurantId}/reviews`; const res = await fetch(endpoint); const data = await res.json(); setReviews(reviewFilter === 'few' ? data.selected_reviews || [] : data.reviews || []); } catch (e) {} finally { setLoadingReviews(false); } };
      fetchReviews();
    }
  }, [selectedRestaurantId, reviewFilter]);

  const handleRunCorrelation = async () => {
    setActiveModal('correlation'); setLoadingCorrelation(true); setCorrelationData(null);
    try { const res = await fetch(`${API_BASE_URL}/correlated-review-insights?restaurant_id=${selectedRestaurantId}`); const data = await res.json(); setCorrelationData(data); } catch (e) { setCorrelationData({ error: "Failed to generate correlation analysis." }); } finally { setLoadingCorrelation(false); }
  };

  // --- PDF EXPORT FUNCTION ---
  const exportPDF = async () => {
    if (!pdfContainerRef.current) return;
    setDownloadingPDF(true);
    
    const element = pdfContainerRef.current;
    const opt = {
      margin:       0.5,
      filename:     `Zomato_CTR_Report_${selectedSession}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, windowWidth: 800 },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    try {
      await html2pdf().set(opt).from(element).save();
    } catch (error) {
      console.error("PDF Generation Failed", error);
    } finally {
      setDownloadingPDF(false);
    }
  };


  // --- ANIMATION VARIANTS ---
  const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
  const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  // --- RENDERERS ---
  const renderDashboard = () => (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="flex flex-col h-full space-y-6">
      
      {/* Controls Bar */}
      <div className="flex flex-wrap justify-between items-center bg-slate-900/60 backdrop-blur-md p-4 rounded-xl border border-slate-700/50 shadow-lg">
        <div className="flex items-center space-x-4 w-full md:w-auto mb-4 md:mb-0">
          <label className="font-semibold text-slate-300 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#E23744]" /> Select Stream:
          </label>
          <select 
            value={selectedSession} onChange={(e) => setSelectedSession(e.target.value)}
            className="bg-slate-800 border-slate-700 text-white rounded-lg border p-2 focus:ring-[#E23744] focus:border-[#E23744] min-w-[250px] outline-none transition-all hover:bg-slate-700"
          >
            {sessionIds.map(id => <option key={id} value={id}>{id}</option>)}
          </select>
        </div>
        
        <div className="flex space-x-3 w-full md:w-auto flex-wrap gap-y-2">
          {['viz', 'insights', 'suggestions'].map((type, idx) => {
            const icons = { viz: <Network className="w-4 h-4"/>, insights: <Lightbulb className="w-4 h-4"/>, suggestions: <Activity className="w-4 h-4"/> };
            const labels = { viz: 'Neural Flow', insights: 'Deep Insights', suggestions: 'System Actions' };
            const colors = { viz: 'hover:border-blue-500 hover:text-blue-400 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)]', insights: 'hover:border-purple-500 hover:text-purple-400 hover:shadow-[0_0_15px_rgba(168,85,247,0.3)]', suggestions: 'hover:border-green-500 hover:text-green-400 hover:shadow-[0_0_15px_rgba(34,197,94,0.3)]' };
            
            return (
              <motion.button 
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} key={type} onClick={() => setActiveModal(type)} disabled={loadingSession} 
                className={`flex items-center justify-center space-x-2 px-4 py-2 bg-slate-800 text-slate-300 border border-slate-700 rounded-lg font-medium transition-all duration-300 disabled:opacity-50 ${colors[type]}`}
              >
                {icons[type]} <span className="hidden sm:inline">{labels[type]}</span>
              </motion.button>
            )
          })}
          
          {/* EXPORT PDF BUTTON */}
          <motion.button 
            whileHover={{ scale: 1.05, boxShadow: "0 0 15px rgba(226,55,68,0.5)" }} whileTap={{ scale: 0.95 }}
            onClick={exportPDF} disabled={loadingSession || downloadingPDF} 
            className="flex items-center justify-center space-x-2 px-4 py-2 bg-[#E23744] text-white border border-red-500 rounded-lg font-bold transition-all duration-300 disabled:opacity-50 disabled:grayscale"
          >
            {downloadingPDF ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            <span className="hidden sm:inline">{downloadingPDF ? 'Generating...' : 'Export PDF'}</span>
          </motion.button>
        </div>
      </div>

      {/* Added min-h-0 to parent flex container to strictly enforce bounds for scrollable children */}
      <div className="flex flex-col lg:flex-row flex-1 gap-6 min-h-0 h-[calc(100vh-220px)]">
        
        {/* Logs Terminal - Hacker Vibe (Scrollable inside its own flex container) */}
        <div className="w-full lg:w-1/2 bg-black rounded-xl border border-slate-800 shadow-2xl flex flex-col min-h-0 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#E23744] to-transparent opacity-50 group-hover:opacity-100 transition-opacity"></div>
          <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center z-10 shrink-0">
            <h3 className="font-bold text-slate-200 flex items-center"><TerminalSquare className="w-5 h-5 mr-2 text-emerald-400" /> Terminal: Behavior Matrix</h3>
            <div className="flex gap-1.5"><div className="w-3 h-3 rounded-full bg-red-500"></div><div className="w-3 h-3 rounded-full bg-yellow-500"></div><div className="w-3 h-3 rounded-full bg-green-500"></div></div>
          </div>
          <div className="p-5 overflow-y-auto flex-1 font-mono text-sm space-y-3 relative custom-scrollbar">
            {loadingSession ? (
              <div className="flex text-emerald-500 items-center animate-pulse"><Loader2 className="w-5 h-5 animate-spin mr-3"/> Decrypting log packets...</div>
            ) : (
              <motion.div variants={containerVariants} initial="hidden" animate="show">
                {sessionData.logs.map((logEntry, i) => (
                  <motion.div variants={itemVariants} key={logEntry.id} className="text-slate-400 flex items-start gap-3">
                    <span className="text-slate-600 shrink-0">[{new Date(logEntry.timestamp).toLocaleTimeString()}]</span> 
                    <span className={`leading-relaxed ${logEntry.log.includes('error') ? 'text-red-400' : 'text-emerald-400 shadow-emerald-400/20 drop-shadow-md'}`}>
                      {'>'} {logEntry.log}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </div>

        {/* AI Thought Panel - Perfectly Scrollable */}
        <div className="w-full lg:w-1/2 bg-slate-900/40 backdrop-blur-xl rounded-xl border border-slate-700/50 shadow-2xl flex flex-col min-h-0 relative">
          <div className="p-4 border-b border-slate-700/50 bg-slate-800/30 shrink-0">
            <h3 className="font-bold text-white flex items-center">
              <BrainCircuit className="w-5 h-5 mr-2 text-[#E23744] animate-pulse" /> AI Cognitive Reconstruction
            </h3>
          </div>
          <div className="p-6 overflow-y-auto flex-1 prose prose-invert max-w-none custom-scrollbar">
            {loadingSession ? (
               <div className="space-y-4 w-full">
                 {[1,2,3,4,5,6].map(i => <motion.div key={i} initial={{opacity:0}} animate={{opacity:1}} transition={{delay:i*0.1, repeat:Infinity, repeatType:'reverse', duration:1}} className="h-4 bg-slate-800 rounded w-full"></motion.div>)}
               </div>
            ) : (
              <ReactMarkdown rehypePlugins={[rehypeRaw]}>{sessionData.report}</ReactMarkdown>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderAggregated = () => (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex flex-col h-full space-y-6">
      {/* Cool Segmented Toggle */}
      <div className="flex justify-center">
        <div className="bg-slate-900 p-1.5 rounded-xl inline-flex border border-slate-800 shadow-lg relative">
          {['insights', 'reviews'].map((mode) => (
            <button key={mode} onClick={() => setAggMode(mode)} className={`relative z-10 px-8 py-2.5 rounded-lg font-bold text-sm tracking-wide transition-colors ${aggMode === mode ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}>
              {aggMode === mode && <motion.div layoutId="activeTabAgg" className="absolute inset-0 bg-gradient-to-r from-[#E23744] to-red-600 rounded-lg -z-10 shadow-[0_0_20px_rgba(226,55,68,0.4)]" />}
              {mode.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto h-[calc(100vh-220px)] custom-scrollbar pb-10">
        <AnimatePresence mode="wait">
          {aggMode === 'insights' ? (
            <motion.div key="insights" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}} className="space-y-6">
              <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 mb-6 flex items-center">
                <Flame className="w-8 h-8 mr-3 text-[#E23744]" /> Hive-Mind Intelligence
              </h3>
              {loadingInsights ? (
                <div className="flex justify-center items-center h-40"><Loader2 className="w-10 h-10 animate-spin text-[#E23744]" /></div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {aggregatedInsights.map((insight, idx) => (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: idx * 0.1 }} whileHover={{ y: -5, boxShadow: "0 10px 30px -10px rgba(226,55,68,0.3)" }} key={idx} className="p-6 border border-slate-700/50 rounded-xl bg-slate-900/60 backdrop-blur-sm relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-[#E23744] rounded-full mix-blend-screen filter blur-[80px] opacity-10 group-hover:opacity-30 transition-opacity"></div>
                      <Lightbulb className="w-8 h-8 text-[#E23744] mb-4 drop-shadow-[0_0_10px_rgba(226,55,68,0.8)]" />
                      <p className="text-slate-300 font-medium leading-relaxed relative z-10">{insight}</p>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div key="reviews" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}} className="space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-center p-5 bg-slate-900/80 rounded-xl border border-slate-800 gap-4">
                <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
                  <select value={selectedRestaurantId} onChange={(e) => setSelectedRestaurantId(e.target.value)} className="bg-black text-white border-slate-700 rounded-lg p-3 w-full sm:w-[300px] focus:border-[#E23744] outline-none shadow-inner">
                    {restaurants.map(r => <option key={r.id} value={r.id}>{r.name} - {r.location}</option>)}
                  </select>
                  <div className="bg-black p-1 rounded-lg flex border border-slate-800 w-full sm:w-auto">
                    <button onClick={() => setReviewFilter('all')} className={`flex-1 sm:flex-none px-4 py-2 rounded-md text-sm font-bold transition-all ${reviewFilter === 'all' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500'}`}>Raw Data</button>
                    <button onClick={() => setReviewFilter('few')} className={`flex-1 sm:flex-none px-4 py-2 rounded-md text-sm font-bold transition-all flex items-center justify-center ${reviewFilter === 'few' ? 'bg-[#E23744]/20 text-[#E23744] shadow-md border border-[#E23744]/30' : 'text-slate-500'}`}><BrainCircuit className="w-4 h-4 mr-1" /> AI Curated</button>
                  </div>
                </div>
                <motion.button whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(226,55,68,0.5)" }} whileTap={{ scale: 0.95 }} onClick={handleRunCorrelation} disabled={!selectedRestaurantId || reviews.length === 0} className="w-full md:w-auto flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-[#E23744] to-red-700 text-white rounded-lg font-bold transition disabled:opacity-50 disabled:grayscale relative overflow-hidden">
                  <Sparkles className="w-5 h-5 animate-pulse" /> <span>Synthesize Correlation</span>
                </motion.button>
              </div>

              {loadingReviews ? (
                <div className="flex justify-center items-center h-40"><Loader2 className="w-10 h-10 animate-spin text-[#E23744]" /></div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {reviews.map((review, i) => (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} key={review.id} className="p-5 border border-slate-800 rounded-xl bg-slate-900 flex flex-col justify-between hover:border-slate-600 transition-colors">
                      <div>
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <span className="font-bold text-white block">{review.user_name}</span>
                            <span className="text-xs text-slate-500 font-mono block mt-1">{new Date(review.created_at).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-1 bg-yellow-500/10 px-2 py-1 rounded-md border border-yellow-500/20">
                            <span className="text-sm font-bold text-yellow-500">{review.rating}.0</span><Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                          </div>
                        </div>
                        <p className="text-slate-400 text-sm italic leading-relaxed">"{review.review}"</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );

  return (
    <>
      <style>{customStyles}</style>
      <div className="min-h-screen bg-[#050505] text-slate-200 font-sans selection:bg-[#E23744] selection:text-white flex flex-col relative overflow-hidden">
        
        {/* Background ambient glow */}
        <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#E23744] rounded-full mix-blend-screen filter blur-[150px] opacity-[0.03] pointer-events-none"></div>
        <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600 rounded-full mix-blend-screen filter blur-[150px] opacity-[0.02] pointer-events-none"></div>

        <header className="sticky top-0 z-40 bg-black/60 backdrop-blur-xl border-b border-slate-800 shrink-0">
          <div className="max-w-[1600px] mx-auto px-6 h-20 flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <motion.div whileHover={{ rotate: 180 }} transition={{ duration: 0.5 }} className="bg-gradient-to-br from-[#E23744] to-red-800 p-2.5 rounded-xl shadow-[0_0_20px_rgba(226,55,68,0.4)] border border-red-500/50">
                <BrainCircuit className="text-white w-7 h-7" />
              </motion.div>
              <div>
                <h1 className="text-2xl font-black text-white tracking-tight flex items-center">
                  C-Trace <span className="text-slate-600 mx-2 font-normal">/</span> Zomato
                </h1>
                <div className="text-[10px] uppercase tracking-[0.2em] text-[#E23744] font-bold mt-0.5 flex items-center">
                  <Flame className="w-3 h-3 mr-1 inline animate-pulse" /> Overdrive Edition for Sambhaji Patil
                </div>
              </div>
            </div>

            <nav className="flex space-x-2 bg-slate-900/50 p-1.5 rounded-xl border border-slate-800">
              {['dashboard', 'aggregated'].map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)} className={`relative flex items-center px-5 py-2 rounded-lg text-sm font-bold transition-colors z-10 ${activeTab === tab ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}>
                  {activeTab === tab && <motion.div layoutId="activeHeaderTab" className="absolute inset-0 bg-slate-800 rounded-lg -z-10 border border-slate-700" />}
                  {tab === 'dashboard' ? <LayoutDashboard className="w-4 h-4 mr-2" /> : <BarChart3 className="w-4 h-4 mr-2" />}
                  {tab === 'dashboard' ? 'Neural Link' : 'Data Nexus'}
                </button>
              ))}
            </nav>
          </div>
        </header>

        <main className="flex-1 max-w-[1600px] w-full mx-auto p-6 relative z-10 flex flex-col min-h-0">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' ? <motion.div key="dash" className="h-full flex flex-col min-h-0">{renderDashboard()}</motion.div> : <motion.div key="agg" className="h-full flex flex-col min-h-0">{renderAggregated()}</motion.div>}
          </AnimatePresence>
        </main>

        {/* MODALS */}
        <Modal isOpen={activeModal === 'viz'} onClose={() => setActiveModal(null)} title={<><Network className="text-blue-400"/> Behavior Blueprint</>}>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 shadow-inner overflow-x-auto">
            <ReactMarkdown rehypePlugins={[rehypeRaw]} components={{ code({node, inline, className, children, ...props}) { const match = /language-(\w+)/.exec(className || ''); if (!inline && match && match[1] === 'mermaid') return <MermaidRenderer chart={String(children).replace(/\n$/, '')} />; return <code className={className} {...props}>{children}</code> } }}>
              {sessionData.state_flow?.includes('```') ? sessionData.state_flow : `\`\`\`mermaid\n${sessionData.state_flow || 'graph TD;\n A[Awaiting Signal] --> B[Generate Log First];'}\n\`\`\``}
            </ReactMarkdown>
          </div>
        </Modal>

        <Modal isOpen={activeModal === 'insights'} onClose={() => setActiveModal(null)} title={<><Lightbulb className="text-purple-400"/> Extracted Insights</>}>
          <div className="prose prose-invert max-w-none prose-p:text-slate-300 prose-headings:text-purple-300"><ReactMarkdown rehypePlugins={[rehypeRaw]}>{sessionData.insights}</ReactMarkdown></div>
        </Modal>

        <Modal isOpen={activeModal === 'suggestions'} onClose={() => setActiveModal(null)} title={<><Activity className="text-green-400"/> System Directives</>}>
          <div className="prose prose-invert max-w-none prose-p:text-slate-300 prose-headings:text-green-300"><ReactMarkdown rehypePlugins={[rehypeRaw]}>{sessionData.suggestions}</ReactMarkdown></div>
        </Modal>

        <Modal isOpen={activeModal === 'correlation'} onClose={() => setActiveModal(null)} title={<><BrainCircuit className="text-[#E23744]"/> Deep Correlation Matrix</>}>
          <div className="relative">
            {loadingCorrelation ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="relative w-24 h-24 flex items-center justify-center mb-6">
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} className="absolute inset-0 rounded-full border-t-4 border-[#E23744] border-opacity-50"></motion.div>
                  <motion.div animate={{ rotate: -360 }} transition={{ repeat: Infinity, duration: 3, ease: "linear" }} className="absolute inset-2 rounded-full border-b-4 border-red-500 border-opacity-70"></motion.div>
                  <BrainCircuit className="w-10 h-10 text-[#E23744] animate-pulse" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Synthesizing Realities</h3>
                <p className="text-slate-400">Cross-referencing behavioral logs with unstructured sentiment...</p>
              </div>
            ) : correlationData?.error ? (
              <div className="bg-red-950/50 border border-red-500/50 text-red-200 p-6 rounded-xl flex items-center">
                <Activity className="w-6 h-6 mr-3 text-red-500" /> {correlationData.error}
              </div>
            ) : correlationData ? (
              <div className="space-y-6">
                <div className="flex justify-between items-end pb-4 border-b border-slate-800">
                  <div>
                    <p className="text-slate-400 text-sm uppercase tracking-wider mb-1">Target Node</p>
                    <h3 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 m-0">{correlationData.restaurant_name}</h3>
                  </div>
                  <div className="flex gap-4">
                    <div className="text-center px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg">
                      <p className="text-xs text-slate-500 uppercase font-bold">Reviews</p>
                      <p className="text-xl font-mono text-white">{correlationData.reviews_considered}</p>
                    </div>
                    <div className="text-center px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg">
                      <p className="text-xs text-slate-500 uppercase font-bold">Insights</p>
                      <p className="text-xl font-mono text-[#E23744]">{correlationData.insights_considered}</p>
                    </div>
                  </div>
                </div>
                {correlationData.correlation_points?.length > 0 ? (
                  <div className="space-y-4">
                    {correlationData.correlation_points.map((point, index) => (
                      <motion.div initial={{opacity:0, x:-20}} animate={{opacity:1, x:0}} transition={{delay: index*0.1}} key={index} className="flex items-start bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">
                        <div className="bg-red-500/10 p-2 rounded-lg mr-4 border border-red-500/20 shrink-0"><Sparkles className="w-5 h-5 text-[#E23744]" /></div>
                        <span className="text-slate-300 leading-relaxed text-lg">{point}</span>
                      </motion.div>
                    ))}
                  </div>
                ) : ( <div className="text-center py-10 text-slate-500 border border-dashed border-slate-700 rounded-xl bg-slate-900/50">No statistically significant neural pathways detected.</div> )}
              </div>
            ) : null}
          </div>
        </Modal>

        {/* --- HIDDEN PDF TEMPLATE (RENDERED OFFSCREEN) --- */}
        <div className="pdf-offscreen" ref={pdfContainerRef}>
          <div className="p-10 font-sans bg-white text-gray-900 w-full">
            <div className="border-b-4 border-[#E23744] pb-6 mb-8 flex justify-between items-center">
              <div>
                <h1 className="text-4xl font-black text-[#E23744] mb-2">Zomato C-Trace Report</h1>
                <p className="text-gray-500 font-mono text-sm uppercase tracking-widest">OVERDRIVE EDITION - GENERATED BY SAMBHAJI PATIL</p>
              </div>
              <div className="text-right">
                <p className="text-gray-400 font-bold text-sm">SESSION ID</p>
                <p className="font-mono text-lg">{selectedSession}</p>
                <p className="text-gray-400 text-xs mt-1">{new Date().toLocaleString()}</p>
              </div>
            </div>

            <div className="mb-10">
              <h2 className="text-2xl font-bold bg-gray-100 p-3 border-l-4 border-[#E23744] mb-4">1. Raw Behavior Matrix (Logs)</h2>
              <div className="bg-gray-50 p-4 rounded border border-gray-200 font-mono text-sm space-y-2">
                {sessionData.logs.map((log, i) => (
                  <div key={i} className="border-b border-gray-200 pb-2 last:border-0"><span className="text-gray-400 mr-2">[{new Date(log.timestamp).toLocaleTimeString()}]</span> <span className="text-gray-800">{log.log}</span></div>
                ))}
              </div>
            </div>

            <div className="mb-10 page-break-inside-avoid">
              <h2 className="text-2xl font-bold bg-gray-100 p-3 border-l-4 border-[#E23744] mb-4">2. AI Cognitive Reconstruction</h2>
              <div className="prose prose-sm max-w-none text-gray-700"><ReactMarkdown rehypePlugins={[rehypeRaw]}>{sessionData.report}</ReactMarkdown></div>
            </div>

            <div className="mb-10 page-break-inside-avoid">
              <h2 className="text-2xl font-bold bg-gray-100 p-3 border-l-4 border-purple-500 mb-4">3. Deep Insights</h2>
              <div className="prose prose-sm max-w-none text-gray-700 bg-purple-50 p-4 border border-purple-100 rounded-lg"><ReactMarkdown rehypePlugins={[rehypeRaw]}>{sessionData.insights}</ReactMarkdown></div>
            </div>

            <div className="mb-10 page-break-inside-avoid">
              <h2 className="text-2xl font-bold bg-gray-100 p-3 border-l-4 border-green-500 mb-4">4. System Directives (Suggestions)</h2>
              <div className="prose prose-sm max-w-none text-gray-700 bg-green-50 p-4 border border-green-100 rounded-lg"><ReactMarkdown rehypePlugins={[rehypeRaw]}>{sessionData.suggestions}</ReactMarkdown></div>
            </div>

            <div className="mb-10 page-break-inside-avoid">
              <h2 className="text-2xl font-bold bg-gray-100 p-3 border-l-4 border-blue-500 mb-4">5. Behavior Blueprint (State Flow Syntax)</h2>
              <div className="bg-gray-900 text-green-400 p-5 rounded-lg border border-gray-800 font-mono text-sm whitespace-pre-wrap">
                {sessionData.state_flow}
              </div>
            </div>
            
            <div className="mt-12 text-center text-gray-400 text-xs border-t pt-4">
              Generated securely by Zomato Cognitive Trace System
            </div>
          </div>
        </div>
      </div>
    </>
  );
}