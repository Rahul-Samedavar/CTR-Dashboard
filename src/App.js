import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import mermaid from 'mermaid';
import { motion, AnimatePresence } from 'framer-motion';
import html2pdf from 'html2pdf.js';
import { 
  LayoutDashboard, BarChart3, Activity, Lightbulb, Network, 
  X, Star, BrainCircuit, Loader2, TerminalSquare, 
  Sparkles, Flame, Cpu, Download, Zap, Database,
  Radar, GitMerge
} from 'lucide-react';

const API_BASE_URL = 'https://devbytes-og-zomato-backend.hf.space';

// --- HYPER-AESTHETIC CSS ---
const customStyles = `
  /* Sleek Scrollbars */
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(51, 65, 85, 0.6); border-radius: 10px; }
  ::-webkit-scrollbar-thumb:hover { background: #E23744; }

  /* Beautiful AI Prose Styling */
  .ai-prose { font-family: 'Inter', system-ui, sans-serif; }
  .ai-prose p { margin-bottom: 1.6em; line-height: 1.8; color: #cbd5e1; font-size: 1.05rem; }
  .ai-prose h1, .ai-prose h2, .ai-prose h3 { color: #f8fafc; font-weight: 800; letter-spacing: -0.02em; margin-top: 2em; margin-bottom: 1em; }
  .ai-prose h2 { font-size: 1.4rem; display: flex; align-items: center; border-bottom: 1px solid rgba(226, 55, 68, 0.2); padding-bottom: 0.5em; }
  .ai-prose h3 { font-size: 1.2rem; color: #e2e8f0; }
  .ai-prose strong { color: #ffffff; font-weight: 700; background: linear-gradient(90deg, rgba(226,55,68,0.15) 0%, transparent 100%); padding: 0.1em 0.4em; border-radius: 4px; border-left: 2px solid #E23744; }
  .ai-prose ul { margin-bottom: 1.5em; padding-left: 0.5em; }
  .ai-prose li { margin-bottom: 0.8em; color: #94a3b8; line-height: 1.6; position: relative; padding-left: 1.5em; list-style-type: none; }
  .ai-prose li::before { content: '✦'; position: absolute; left: 0; color: #E23744; font-size: 0.9em; opacity: 0.8; }
  .ai-prose blockquote { border-left: 3px solid #E23744; margin: 2em 0; padding: 1.2em 1.5em; background: linear-gradient(90deg, rgba(226,55,68,0.08) 0%, transparent 100%); border-radius: 0 12px 12px 0; color: #e2e8f0; font-style: italic; font-weight: 300; box-shadow: inset 0 0 20px rgba(0,0,0,0.2); }
  .ai-prose code { background: rgba(15, 23, 42, 0.8); border: 1px solid rgba(226, 55, 68, 0.3); padding: 0.2em 0.5em; border-radius: 6px; color: #ff8a8a; font-family: 'JetBrains Mono', monospace; font-size: 0.85em; }

  /* Cyber Terminal Scanlines & Grid */
  .scanlines {
    background: linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0) 50%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0.2));
    background-size: 100% 4px;
    position: absolute; inset: 0; pointer-events: none; z-index: 10; opacity: 0.4;
  }
  .bg-grid {
    background-image: linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px);
    background-size: 40px 40px;
    position: absolute; inset: 0; pointer-events: none; z-index: 0;
  }

  /* Fixed PDF Wrapper - Hidden but renders flawlessly for html2canvas */
  .pdf-wrapper { position: absolute; width: 0; height: 0; overflow: hidden; z-index: -9999; }
  .pdf-content { width: 800px; background-color: #ffffff; color: #000000; }
`;

// --- BULLETPROOF MERMAID RENDERER ---
const MermaidRenderer = ({ chart, idSuffix = '' }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    mermaid.initialize({
      startOnLoad: false, theme: 'dark', securityLevel: 'loose', suppressErrorRendering: true, 
      themeVariables: { primaryColor: '#E23744', primaryTextColor: '#fff', lineColor: '#E23744', clusterBkg: '#0f172a', nodeBorder: '#E23744' }
    });

    const renderChart = async () => {
      if (!chart || !containerRef.current) return;
      const id = `mermaid-${idSuffix}-${Math.random().toString(36).substr(2, 9)}`;
      try {
        await mermaid.parse(chart);
        const { svg } = await mermaid.render(id, chart);
        if (isMounted && containerRef.current) containerRef.current.innerHTML = svg;
      } catch (error) {
        if (isMounted && containerRef.current) {
          containerRef.current.innerHTML = `<div class="p-4 border border-red-500/30 bg-red-500/10 text-red-400 rounded-lg text-sm font-mono text-center">⚠️ Neural blueprint syntax error.</div>`;
        }
      } finally {
        const orphaned = document.getElementById(`d${id}`);
        if (orphaned) orphaned.remove();
      }
    };
    renderChart();
    return () => { isMounted = false; };
  }, [chart, idSuffix]);

  return <div ref={containerRef} className="w-full flex justify-center overflow-x-auto py-2" />;
};

// --- ANIMATED MODAL COMPONENT ---
const Modal = ({ isOpen, onClose, title, children }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div initial={{ scale: 0.9, y: 30, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.95, y: 20, opacity: 0 }} transition={{ type: "spring", damping: 25, stiffness: 300 }} className="bg-[#050810] border border-slate-700/50 shadow-[0_0_80px_rgba(226,55,68,0.2)] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden relative">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#E23744] to-transparent opacity-70"></div>
          <div className="flex justify-between items-center p-5 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md z-10">
            <h2 className="text-xl font-black text-white flex items-center gap-3 tracking-wide">{title}</h2>
            <button onClick={onClose} className="p-2 hover:bg-red-500/20 rounded-full transition-colors text-slate-400 hover:text-red-400"><X className="w-5 h-5" /></button>
          </div>
          <div className="p-6 overflow-y-auto bg-gradient-to-b from-slate-900/80 to-[#02040a] z-0">{children}</div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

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

  // Separate refs for different PDF reports
  const pdfDashRef = useRef(null);
  const pdfAggRef = useRef(null);

  // Helper for extracting mermaid code
  const rawMermaid = sessionData.state_flow?.replace(/```mermaid\n?|```/g, '') || '';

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
          setSessionData({ logs: data.logs || [], report: data.report || "", insights: data.insights || "", suggestions: data.suggestions || "", state_flow: data.state_flow || "" });
        } catch (e) {} finally { setLoadingSession(false); }
      };
      fetchSessionData();
    }
  }, [selectedSession]);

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
    try { const res = await fetch(`${API_BASE_URL}/correlated-review-insights?restaurant_id=${selectedRestaurantId}`); const data = await res.json(); setCorrelationData(data); } catch (e) { setCorrelationData({ error: "Failed to generate correlation." }); } finally { setLoadingCorrelation(false); }
  };

  // --- CONTEXT-AWARE PDF EXPORT ---
  const exportPDF = async () => {
    setDownloadingPDF(true);
    const element = activeTab === 'dashboard' ? pdfDashRef.current : pdfAggRef.current;
    if (!element) { setDownloadingPDF(false); return; }
    
    const filename = activeTab === 'dashboard' 
      ? `Zomato_CTR_Session_${selectedSession}.pdf` 
      : `Zomato_HiveMind_Report.pdf`;

    const opt = {
      margin:       [0.4, 0.4, 0.4, 0.4],
      filename:     filename,
      image:        { type: 'jpeg', quality: 1 },
      html2canvas:  { scale: 2, useCORS: true, windowWidth: 800, scrollX: 0, scrollY: 0 },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    try { await html2pdf().set(opt).from(element).save(); } 
    catch (error) { console.error("PDF Gen Failed", error); } 
    finally { setDownloadingPDF(false); }
  };

  // --- RENDERERS ---
  const renderDashboard = () => (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col h-full space-y-6">
      <div className="flex flex-wrap justify-between items-center bg-[#0a0f1c]/80 backdrop-blur-xl p-4 rounded-2xl border border-slate-700/50 shadow-[0_0_40px_rgba(0,0,0,0.6)] z-20">
        <div className="flex items-center space-x-4 w-full md:w-auto mb-4 md:mb-0">
          <div className="bg-[#02040a] p-2.5 rounded-xl border border-slate-700/80 flex items-center space-x-3 shadow-inner">
            <Database className="w-5 h-5 text-[#E23744]" />
            <select value={selectedSession} onChange={(e) => setSelectedSession(e.target.value)} className="bg-transparent text-white font-mono text-sm min-w-[280px] outline-none cursor-pointer">
              {sessionIds.map(id => <option key={id} value={id} className="bg-slate-900">{id}</option>)}
            </select>
          </div>
        </div>
        
        <div className="flex space-x-3 w-full md:w-auto flex-wrap gap-y-2">
          {['viz', 'insights', 'suggestions'].map((type) => {
            const icons = { viz: <Network className="w-4 h-4"/>, insights: <Lightbulb className="w-4 h-4"/>, suggestions: <Activity className="w-4 h-4"/> };
            const labels = { viz: 'Neural Flow', insights: 'Deep Insights', suggestions: 'System Actions' };
            const styles = { viz: 'hover:border-blue-500/50 hover:text-blue-400 hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:bg-blue-500/10', insights: 'hover:border-purple-500/50 hover:text-purple-400 hover:shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:bg-purple-500/10', suggestions: 'hover:border-green-500/50 hover:text-green-400 hover:shadow-[0_0_20px_rgba(34,197,94,0.3)] hover:bg-green-500/10' };
            return (
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} key={type} onClick={() => setActiveModal(type)} disabled={loadingSession} className={`flex items-center space-x-2 px-5 py-2.5 bg-[#050810] text-slate-300 border border-slate-700/50 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 ${styles[type]}`}>
                {icons[type]} <span className="hidden sm:inline">{labels[type]}</span>
              </motion.button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row flex-1 gap-6 min-h-0 h-[calc(100vh-220px)] relative z-10">
        {/* Hacker Terminal */}
        <div className="w-full lg:w-5/12 bg-[#02040a] rounded-2xl border border-slate-800 shadow-[inset_0_0_80px_rgba(0,0,0,0.8)] flex flex-col min-h-0 relative overflow-hidden group">
          <div className="scanlines"></div>
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#E23744] to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-1000"></div>
          
          <div className="p-4 border-b border-slate-800 bg-[#050810]/90 flex justify-between items-center z-20 shrink-0 backdrop-blur-md">
            <h3 className="font-bold text-slate-300 flex items-center font-mono text-[13px] tracking-widest uppercase">
              <Zap className="w-4 h-4 mr-2 text-emerald-500 animate-pulse" /> matrix_logs.exe
            </h3>
            <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-slate-700 hover:bg-red-500 transition-colors"></div>
                <div className="w-3 h-3 rounded-full bg-slate-700 hover:bg-yellow-500 transition-colors"></div>
                <div className="w-3 h-3 rounded-full bg-slate-700 hover:bg-green-500 transition-colors"></div>
            </div>
          </div>

          <div className="p-6 overflow-y-auto flex-1 font-mono text-[13px] space-y-3 relative z-20 custom-scrollbar">
            {loadingSession ? (
              <div className="flex text-emerald-500 items-center animate-pulse"><Loader2 className="w-5 h-5 animate-spin mr-3"/> Decrypting secure packets...</div>
            ) : (
              <motion.div initial="hidden" animate="show" variants={{ hidden:{opacity:0}, show:{opacity:1, transition:{staggerChildren: 0.05}} }}>
                {sessionData.logs.map((logEntry, i) => (
                  <motion.div variants={{ hidden:{opacity:0, x:-20}, show:{opacity:1, x:0} }} key={logEntry.id} className="text-slate-400 flex items-start gap-3 hover:bg-white/5 p-1.5 -mx-1.5 rounded transition-colors group/log">
                    <span className="text-slate-600 shrink-0 group-hover/log:text-slate-400 transition-colors">[{new Date(logEntry.timestamp).toLocaleTimeString()}]</span> 
                    <span className={`leading-relaxed ${logEntry.log.includes('error') ? 'text-red-400 drop-shadow-[0_0_8px_rgba(248,113,113,0.6)]' : 'text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.4)]'}`}>
                      <span className="text-emerald-600 mr-2">❯</span>{logEntry.log}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </div>

        {/* AI Thought Panel */}
        <div className="w-full lg:w-7/12 bg-[#0a0f1c]/80 backdrop-blur-2xl rounded-2xl border border-slate-700/50 shadow-[0_0_50px_rgba(226,55,68,0.05)] flex flex-col min-h-0 relative overflow-hidden group">
          <div className="absolute top-[-150px] right-[-150px] w-[400px] h-[400px] bg-[#E23744] rounded-full mix-blend-screen filter blur-[150px] opacity-10 group-hover:opacity-20 transition-opacity duration-1000 pointer-events-none"></div>
          
          <div className="p-5 border-b border-slate-700/50 bg-[#02040a]/80 shrink-0 z-10 flex justify-between items-center">
            <h3 className="font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 flex items-center tracking-wide text-lg">
              <BrainCircuit className="w-6 h-6 mr-3 text-[#E23744] drop-shadow-[0_0_10px_rgba(226,55,68,0.8)]" /> 
              Cognitive Reconstruction
            </h3>
            <div className="px-4 py-1.5 bg-[#E23744]/10 border border-[#E23744]/30 rounded-full text-xs font-bold text-[#E23744] flex items-center shadow-[0_0_10px_rgba(226,55,68,0.2)]">
                <Radar className="w-3.5 h-3.5 mr-1.5 animate-spin-slow" /> Synthesis Active
            </div>
          </div>
          
          <div className="p-8 overflow-y-auto flex-1 ai-prose max-w-none custom-scrollbar z-10 bg-gradient-to-b from-transparent to-[#02040a]/80 relative">
            {loadingSession ? (
               <div className="space-y-8 w-full">
                 {[1,2,3].map(i => (
                    <motion.div key={i} initial={{opacity:0}} animate={{opacity:1}} transition={{delay:i*0.1, repeat:Infinity, repeatType:'reverse', duration:1.5}} className="space-y-4">
                        <div className="h-6 bg-slate-800/80 rounded-md w-1/3"></div>
                        <div className="h-4 bg-slate-800/50 rounded w-full"></div>
                        <div className="h-4 bg-slate-800/50 rounded w-5/6"></div>
                        <div className="h-4 bg-slate-800/50 rounded w-4/6"></div>
                    </motion.div>
                 ))}
               </div>
            ) : ( <ReactMarkdown rehypePlugins={[rehypeRaw]}>{sessionData.report}</ReactMarkdown> )}
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderAggregated = () => (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col h-full space-y-6 z-20">
      <div className="flex justify-center relative z-20">
        <div className="bg-[#02040a] p-1.5 rounded-xl inline-flex border border-slate-700/80 shadow-[0_0_40px_rgba(0,0,0,0.6)] relative backdrop-blur-xl">
          {['insights', 'reviews'].map((mode) => (
            <button key={mode} onClick={() => setAggMode(mode)} className={`relative z-10 px-12 py-3.5 rounded-lg font-black text-sm tracking-widest uppercase transition-colors ${aggMode === mode ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}>
              {aggMode === mode && <motion.div layoutId="activeTabAgg" className="absolute inset-0 bg-gradient-to-r from-[#E23744] to-red-700 rounded-lg -z-10 shadow-[0_0_20px_rgba(226,55,68,0.6)]" />}
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto h-[calc(100vh-220px)] custom-scrollbar pb-10 relative z-10">
        <AnimatePresence mode="wait">
          {aggMode === 'insights' ? (
            <motion.div key="insights" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}} className="space-y-8">
              <h3 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-500 mb-10 flex items-center justify-center text-center tracking-tight">
                <Flame className="w-10 h-10 mr-4 text-[#E23744] animate-pulse drop-shadow-[0_0_15px_rgba(226,55,68,0.8)]" /> Hive-Mind Matrix
              </h3>
              {loadingInsights ? (
                <div className="flex justify-center items-center h-60"><Loader2 className="w-12 h-12 animate-spin text-[#E23744]" /></div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
                  {aggregatedInsights.map((insight, idx) => (
                    <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: idx * 0.1, type: "spring", stiffness: 100 }} whileHover={{ y: -8, scale: 1.02 }} key={idx} className="p-8 border border-slate-700/50 rounded-2xl bg-[#050810]/80 backdrop-blur-xl relative overflow-hidden group shadow-2xl">
                      <div className="absolute top-[-50%] right-[-50%] w-[100%] h-[100%] bg-gradient-to-b from-[#E23744]/10 to-transparent rounded-full mix-blend-screen opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none transform rotate-45"></div>
                      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-[#E23744] to-transparent shadow-[0_0_10px_rgba(226,55,68,0.8)]"></div>
                      <Lightbulb className="w-8 h-8 text-[#E23744] mb-5 drop-shadow-[0_0_15px_rgba(226,55,68,0.8)]" />
                      <p className="text-slate-200 font-medium leading-relaxed relative z-10 text-lg">{insight}</p>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div key="reviews" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}} className="space-y-8">
              <div className="flex flex-col md:flex-row justify-between items-center p-6 bg-[#050810]/90 rounded-2xl border border-slate-700/60 shadow-[0_0_40px_rgba(0,0,0,0.5)] gap-4 backdrop-blur-2xl max-w-7xl mx-auto w-full relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#E23744]/5 to-transparent pointer-events-none"></div>
                <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto relative z-10">
                  <select value={selectedRestaurantId} onChange={(e) => setSelectedRestaurantId(e.target.value)} className="bg-[#02040a] text-white border border-slate-700 rounded-xl p-3.5 w-full sm:w-[350px] focus:border-[#E23744] focus:ring-1 focus:ring-[#E23744] outline-none shadow-inner font-medium">
                    {restaurants.map(r => <option key={r.id} value={r.id}>{r.name} - {r.location}</option>)}
                  </select>
                  <div className="bg-[#02040a] p-1.5 rounded-xl flex border border-slate-700/80 w-full sm:w-auto">
                    <button onClick={() => setReviewFilter('all')} className={`flex-1 sm:flex-none px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${reviewFilter === 'all' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'}`}>Raw Data</button>
                    <button onClick={() => setReviewFilter('few')} className={`flex-1 sm:flex-none px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center ${reviewFilter === 'few' ? 'bg-[#E23744]/20 text-[#E23744] shadow-[0_0_15px_rgba(226,55,68,0.3)] border border-[#E23744]/40' : 'text-slate-500 hover:text-slate-300'}`}><BrainCircuit className="w-4 h-4 mr-2" /> AI Curated</button>
                  </div>
                </div>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleRunCorrelation} disabled={!selectedRestaurantId || reviews.length === 0} className="w-full md:w-auto flex items-center justify-center space-x-2 px-8 py-4 bg-gradient-to-r from-[#E23744] to-red-700 text-white rounded-xl font-bold transition-all disabled:opacity-50 shadow-[0_0_30px_rgba(226,55,68,0.5)] hover:shadow-[0_0_40px_rgba(226,55,68,0.7)] relative overflow-hidden group z-10">
                  <div className="absolute inset-0 w-full h-full bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></div>
                  <GitMerge className="w-5 h-5 animate-bounce relative z-10" /> <span className="relative z-10 tracking-wide">Synthesize Correlation</span>
                </motion.button>
              </div>

              {loadingReviews ? (
                <div className="flex justify-center items-center h-40"><Loader2 className="w-12 h-12 animate-spin text-[#E23744]" /></div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto w-full">
                  {reviews.map((review, i) => (
                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, type: "spring", stiffness: 100 }} key={review.id} className="p-6 border border-slate-700/50 rounded-2xl bg-[#050810]/60 backdrop-blur-md flex flex-col justify-between hover:border-[#E23744]/50 transition-colors shadow-lg hover:shadow-[0_0_30px_rgba(226,55,68,0.15)] group relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-slate-800 to-transparent opacity-50 group-hover:from-[#E23744]/20 transition-colors rounded-bl-full"></div>
                      <div className="relative z-10">
                        <div className="flex justify-between items-start mb-5">
                          <div>
                            <span className="font-bold text-slate-200 block text-lg group-hover:text-white transition-colors">{review.user_name}</span>
                            <span className="text-xs text-slate-500 font-mono block mt-1">{new Date(review.created_at).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-1.5 bg-yellow-500/10 px-3 py-1.5 rounded-lg border border-yellow-500/30 shadow-[0_0_10px_rgba(234,179,8,0.2)]">
                            <span className="text-sm font-black text-yellow-500">{review.rating}.0</span><Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                          </div>
                        </div>
                        <p className="text-slate-400 text-[15px] italic leading-relaxed">"{review.review}"</p>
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
      <div className="min-h-screen bg-[#02040a] text-slate-200 font-sans selection:bg-[#E23744] selection:text-white flex flex-col relative overflow-hidden">
        
        {/* Intense Dynamic Background 🔥 */}
        <div className="bg-grid"></div>
        <div className="fixed top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[#E23744] rounded-full mix-blend-screen filter blur-[250px] opacity-[0.05] pointer-events-none animate-[pulse_8s_ease-in-out_infinite]"></div>
        <div className="fixed bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-600 rounded-full mix-blend-screen filter blur-[250px] opacity-[0.04] pointer-events-none animate-[pulse_10s_ease-in-out_infinite_reverse]"></div>
        <div className="fixed top-[40%] left-[40%] w-[30%] h-[30%] bg-purple-600 rounded-full mix-blend-screen filter blur-[200px] opacity-[0.03] pointer-events-none"></div>

        {/* Floating Cyber Particles */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
            {[...Array(15)].map((_, i) => (
                <motion.div key={i} className="absolute w-1 h-1 bg-[#E23744] rounded-full opacity-30 blur-[1px]"
                    animate={{ y: ["-10vh", "110vh"], x: [Math.random() * 100 + "vw", Math.random() * 100 + "vw"] }}
                    transition={{ duration: Math.random() * 10 + 15, repeat: Infinity, ease: "linear", delay: Math.random() * 10 }}
                />
            ))}
        </div>

        <header className="sticky top-0 z-40 bg-[#02040a]/80 backdrop-blur-2xl border-b border-slate-800/80 shrink-0 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
          <div className="max-w-[1600px] mx-auto px-6 h-24 flex justify-between items-center">
            <div className="flex items-center space-x-5">
              <motion.div whileHover={{ rotate: 180, scale: 1.1 }} transition={{ duration: 0.6, type: "spring" }} className="relative group">
                <div className="absolute inset-0 bg-[#E23744] rounded-xl blur-lg opacity-50 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative bg-gradient-to-br from-[#E23744] to-red-900 p-3.5 rounded-xl border border-red-400/50 shadow-[0_0_20px_rgba(226,55,68,0.5)]">
                  <BrainCircuit className="text-white w-8 h-8" />
                </div>
              </motion.div>
              <div>
                <h1 className="text-3xl font-black text-white tracking-tight flex items-center">
                  C-Trace <span className="text-slate-600 mx-3 font-light">|</span> Zomato
                </h1>
                <div className="text-[11px] uppercase tracking-[0.25em] text-[#E23744] font-bold mt-1 flex items-center bg-[#E23744]/10 inline-block px-2 py-0.5 rounded border border-[#E23744]/20">
                  <Flame className="w-3.5 h-3.5 mr-1.5 inline animate-pulse" /> Overdrive Edition
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <nav className="flex space-x-2 bg-[#050810] p-1.5 rounded-xl border border-slate-800 shadow-inner">
                {['dashboard', 'aggregated'].map((tab) => (
                  <button key={tab} onClick={() => setActiveTab(tab)} className={`relative flex items-center px-6 py-2.5 rounded-lg text-sm font-bold transition-colors z-10 ${activeTab === tab ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}>
                    {activeTab === tab && <motion.div layoutId="activeHeaderTab" className="absolute inset-0 bg-slate-800/90 rounded-lg -z-10 border border-slate-700/50 shadow-[0_0_15px_rgba(255,255,255,0.05)]" />}
                    {tab === 'dashboard' ? <LayoutDashboard className="w-4 h-4 mr-2" /> : <BarChart3 className="w-4 h-4 mr-2" />}
                    {tab === 'dashboard' ? 'Neural Link' : 'Data Nexus'}
                  </button>
                ))}
              </nav>

              {/* GLOBAL EXPORT BUTTON */}
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={exportPDF} disabled={loadingSession || downloadingPDF} className="group relative flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-[#E23744] to-red-600 text-white border border-red-400/30 rounded-xl font-bold transition-all duration-300 disabled:opacity-50 overflow-hidden shadow-[0_0_20px_rgba(226,55,68,0.4)]">
                <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
                {downloadingPDF ? <Loader2 className="w-5 h-5 animate-spin relative z-10" /> : <Download className="w-5 h-5 relative z-10" />}
                <span className="hidden sm:inline relative z-10">{downloadingPDF ? 'Extracting...' : 'Export PDF'}</span>
              </motion.button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-[1600px] w-full mx-auto p-6 relative z-10 flex flex-col min-h-0">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' ? <motion.div key="dash" className="h-full flex flex-col min-h-0">{renderDashboard()}</motion.div> : <motion.div key="agg" className="h-full flex flex-col min-h-0">{renderAggregated()}</motion.div>}
          </AnimatePresence>
        </main>

        {/* MODALS */}
        <Modal isOpen={activeModal === 'viz'} onClose={() => setActiveModal(null)} title={<><Network className="text-blue-400 w-6 h-6"/> Behavior Blueprint</>}>
          <div className="bg-[#02040a] p-6 rounded-xl border border-slate-800 shadow-[inset_0_0_40px_rgba(0,0,0,0.8)] overflow-x-auto relative group">
            <div className="scanlines"></div>
            <div className="relative z-20"><MermaidRenderer chart={rawMermaid || 'graph TD; A[Awaiting Signal] --> B[Generate Log First];'} idSuffix="modal" /></div>
          </div>
        </Modal>

        <Modal isOpen={activeModal === 'insights'} onClose={() => setActiveModal(null)} title={<><Lightbulb className="text-purple-400 w-6 h-6"/> Extracted Insights</>}>
          <div className="ai-prose max-w-none bg-[#050810] p-8 rounded-xl border border-slate-800 shadow-inner"><ReactMarkdown rehypePlugins={[rehypeRaw]}>{sessionData.insights}</ReactMarkdown></div>
        </Modal>

        <Modal isOpen={activeModal === 'suggestions'} onClose={() => setActiveModal(null)} title={<><Activity className="text-green-400 w-6 h-6"/> System Directives</>}>
          <div className="ai-prose max-w-none bg-[#050810] p-8 rounded-xl border border-slate-800 shadow-inner"><ReactMarkdown rehypePlugins={[rehypeRaw]}>{sessionData.suggestions}</ReactMarkdown></div>
        </Modal>

        <Modal isOpen={activeModal === 'correlation'} onClose={() => setActiveModal(null)} title={<><GitMerge className="text-[#E23744] w-6 h-6"/> Deep Correlation Matrix</>}>
          <div className="relative">
            {loadingCorrelation ? (
              <div className="flex flex-col items-center justify-center py-24">
                <div className="relative w-32 h-32 flex items-center justify-center mb-8">
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} className="absolute inset-0 rounded-full border-t-4 border-[#E23744] border-opacity-50"></motion.div>
                  <motion.div animate={{ rotate: -360 }} transition={{ repeat: Infinity, duration: 3, ease: "linear" }} className="absolute inset-3 rounded-full border-b-4 border-red-500 border-opacity-70"></motion.div>
                  <BrainCircuit className="w-14 h-14 text-[#E23744] animate-pulse drop-shadow-[0_0_20px_rgba(226,55,68,0.8)]" />
                </div>
                <h3 className="text-3xl font-black text-white mb-3 tracking-wide">Synthesizing Realities</h3>
                <p className="text-slate-400 text-lg">Cross-referencing behavioral logs with unstructured sentiment...</p>
              </div>
            ) : correlationData?.error ? (
              <div className="bg-red-950/40 border border-red-500/50 text-red-200 p-6 rounded-xl flex items-center shadow-[inset_0_0_20px_rgba(239,68,68,0.2)]">
                <Activity className="w-6 h-6 mr-3 text-red-500" /> {correlationData.error}
              </div>
            ) : correlationData ? (
              <div className="space-y-8">
                <div className="flex justify-between items-end pb-6 border-b border-slate-700/50">
                  <div>
                    <p className="text-slate-500 text-sm uppercase tracking-widest font-black mb-2 flex items-center"><Radar className="w-4 h-4 mr-2 text-[#E23744]" /> Target Node</p>
                    <h3 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 m-0 tracking-tight">{correlationData.restaurant_name}</h3>
                  </div>
                  <div className="flex gap-4">
                    <div className="text-center px-6 py-4 bg-[#02040a] border border-slate-700/50 rounded-xl shadow-inner min-w-[120px]">
                      <p className="text-xs text-slate-500 uppercase font-black mb-2">Reviews</p>
                      <p className="text-3xl font-mono text-white">{correlationData.reviews_considered}</p>
                    </div>
                    <div className="text-center px-6 py-4 bg-[#02040a] border border-[#E23744]/30 rounded-xl shadow-[inset_0_0_20px_rgba(226,55,68,0.1)] min-w-[120px]">
                      <p className="text-xs text-[#E23744] uppercase font-black mb-2">Insights</p>
                      <p className="text-3xl font-mono text-[#E23744] drop-shadow-[0_0_10px_rgba(226,55,68,0.6)]">{correlationData.insights_considered}</p>
                    </div>
                  </div>
                </div>
                {correlationData.correlation_points?.length > 0 ? (
                  <div className="space-y-5">
                    {correlationData.correlation_points.map((point, index) => (
                      <motion.div initial={{opacity:0, x:-20}} animate={{opacity:1, x:0}} transition={{delay: index*0.1}} key={index} className="flex items-start bg-slate-800/30 p-6 rounded-xl border border-slate-700/50 hover:bg-slate-800/60 transition-colors shadow-lg">
                        <div className="bg-red-500/10 p-3 rounded-xl mr-5 border border-red-500/20 shrink-0 shadow-[0_0_15px_rgba(226,55,68,0.2)]"><Sparkles className="w-6 h-6 text-[#E23744]" /></div>
                        <span className="text-slate-200 leading-relaxed text-lg font-medium">{point}</span>
                      </motion.div>
                    ))}
                  </div>
                ) : ( <div className="text-center py-16 text-slate-500 border border-dashed border-slate-700/50 rounded-xl bg-slate-900/30 text-xl font-bold">No statistically significant neural pathways detected.</div> )}
              </div>
            ) : null}
          </div>
        </Modal>

        {/* =========================================
            BULLETPROOF HIDDEN PDF TEMPLATES 
            ========================================= */}
        <div className="pdf-wrapper">
          
          {/* 1. DASHBOARD / SESSION PDF */}
          <div className="pdf-content" ref={pdfDashRef}>
            <div style={{ padding: '40px', fontFamily: 'sans-serif' }}>
              <div style={{ borderBottom: '4px solid #E23744', paddingBottom: '20px', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#E23744', margin: '0 0 8px 0' }}>Zomato C-Trace Report</h1>
                  <p style={{ color: '#6b7280', fontFamily: 'monospace', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '2px', margin: 0 }}>OVERDRIVE EDITION - BY SAMBHAJI PATIL</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ color: '#9ca3af', fontWeight: 'bold', fontSize: '12px', margin: '0 0 4px 0' }}>SESSION ID</p>
                  <p style={{ fontFamily: 'monospace', fontSize: '16px', margin: '0 0 4px 0' }}>{selectedSession}</p>
                  <p style={{ color: '#9ca3af', fontSize: '10px', margin: 0 }}>{new Date().toLocaleString()}</p>
                </div>
              </div>

              <div style={{ marginBottom: '40px' }}>
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', backgroundColor: '#f3f4f6', padding: '12px', borderLeft: '4px solid #E23744', margin: '0 0 16px 0' }}>1. Raw Behavior Matrix</h2>
                <div style={{ backgroundColor: '#f9fafb', padding: '16px', borderRadius: '4px', border: '1px solid #e5e7eb', fontFamily: 'monospace', fontSize: '12px', color: '#374151' }}>
                  {sessionData.logs.map((log, i) => (
                    <div key={i} style={{ borderBottom: '1px solid #e5e7eb', paddingBottom: '8px', marginBottom: '8px' }}>
                      <span style={{ color: '#9ca3af', marginRight: '8px' }}>[{new Date(log.timestamp).toLocaleTimeString()}]</span> <span>{log.log}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '40px', pageBreakInside: 'avoid' }}>
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', backgroundColor: '#f3f4f6', padding: '12px', borderLeft: '4px solid #E23744', margin: '0 0 16px 0' }}>2. AI Cognitive Reconstruction</h2>
                <div style={{ color: '#374151', fontSize: '14px', lineHeight: '1.6' }}><ReactMarkdown rehypePlugins={[rehypeRaw]}>{sessionData.report}</ReactMarkdown></div>
              </div>

              <div style={{ marginBottom: '40px', pageBreakInside: 'avoid' }}>
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', backgroundColor: '#f3f4f6', padding: '12px', borderLeft: '4px solid #8b5cf6', margin: '0 0 16px 0' }}>3. Deep Insights</h2>
                <div style={{ backgroundColor: '#f5f3ff', padding: '16px', border: '1px solid #ede9fe', borderRadius: '8px', color: '#374151', fontSize: '14px' }}><ReactMarkdown rehypePlugins={[rehypeRaw]}>{sessionData.insights}</ReactMarkdown></div>
              </div>

              <div style={{ marginBottom: '40px', pageBreakInside: 'avoid' }}>
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', backgroundColor: '#f3f4f6', padding: '12px', borderLeft: '4px solid #10b981', margin: '0 0 16px 0' }}>4. System Directives</h2>
                <div style={{ backgroundColor: '#ecfdf5', padding: '16px', border: '1px solid #d1fae5', borderRadius: '8px', color: '#374151', fontSize: '14px' }}><ReactMarkdown rehypePlugins={[rehypeRaw]}>{sessionData.suggestions}</ReactMarkdown></div>
              </div>

              <div style={{ marginBottom: '40px', pageBreakInside: 'avoid' }}>
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', backgroundColor: '#f3f4f6', padding: '12px', borderLeft: '4px solid #3b82f6', margin: '0 0 16px 0' }}>5. Behavior Blueprint (Neural Graph)</h2>
                {/* DARK BACKGROUND CONTAINER FOR MERMAID TO RENDER PROPERLY */}
                <div style={{ backgroundColor: '#0f172a', padding: '20px', borderRadius: '8px', border: '1px solid #1e293b' }}>
                  <MermaidRenderer chart={rawMermaid || 'graph TD; A[Awaiting Signal] --> B[Generate Log];'} idSuffix="pdf-dash" />
                </div>
              </div>
              
              <div style={{ marginTop: '48px', textAlign: 'center', color: '#9ca3af', fontSize: '10px', borderTop: '1px solid #e5e7eb', paddingTop: '16px' }}>
                Generated securely by Zomato Cognitive Trace System
              </div>
            </div>
          </div>

          {/* 2. AGGREGATED / HIVE-MIND PDF */}
          <div className="pdf-content" ref={pdfAggRef}>
            <div style={{ padding: '40px', fontFamily: 'sans-serif' }}>
              <div style={{ borderBottom: '4px solid #E23744', paddingBottom: '20px', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#E23744', margin: '0 0 8px 0' }}>Hive-Mind Intelligence Report</h1>
                  <p style={{ color: '#6b7280', fontFamily: 'monospace', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '2px', margin: 0 }}>AGGREGATED DATA NEXUS</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ color: '#9ca3af', fontSize: '10px', margin: 0 }}>{new Date().toLocaleString()}</p>
                </div>
              </div>

              <div style={{ marginBottom: '40px' }}>
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', backgroundColor: '#f3f4f6', padding: '12px', borderLeft: '4px solid #f59e0b', margin: '0 0 16px 0' }}>1. Aggregated System Insights</h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
                  {aggregatedInsights.length > 0 ? aggregatedInsights.map((insight, idx) => (
                    <div key={idx} style={{ backgroundColor: '#fffbeb', padding: '16px', border: '1px solid #fef3c7', borderRadius: '8px', color: '#374151', fontSize: '14px', display: 'flex', alignItems: 'flex-start' }}>
                      <span style={{ color: '#f59e0b', fontSize: '20px', marginRight: '12px' }}>💡</span>
                      <span>{insight}</span>
                    </div>
                  )) : <p style={{ color: '#9ca3af', fontStyle: 'italic' }}>No insights loaded.</p>}
                </div>
              </div>

              {correlationData && !correlationData.error && (
                <div style={{ marginBottom: '40px', pageBreakInside: 'avoid' }}>
                  <h2 style={{ fontSize: '20px', fontWeight: 'bold', backgroundColor: '#f3f4f6', padding: '12px', borderLeft: '4px solid #E23744', margin: '0 0 16px 0' }}>2. Deep Correlation Matrix</h2>
                  
                  <div style={{ backgroundColor: '#f9fafb', padding: '20px', borderRadius: '8px', border: '1px solid #e5e7eb', marginBottom: '20px' }}>
                    <p style={{ fontSize: '12px', color: '#6b7280', textTransform: 'uppercase', fontWeight: 'bold', margin: '0 0 4px 0' }}>Target Node</p>
                    <h3 style={{ fontSize: '24px', fontWeight: '900', color: '#111827', margin: '0 0 16px 0' }}>{correlationData.restaurant_name}</h3>
                    
                    <div style={{ display: 'flex', gap: '20px' }}>
                      <div><strong style={{ color: '#6b7280' }}>Reviews Evaluated:</strong> <span style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{correlationData.reviews_considered}</span></div>
                      <div><strong style={{ color: '#6b7280' }}>Insights Evaluated:</strong> <span style={{ color: '#E23744', fontFamily: 'monospace', fontWeight: 'bold' }}>{correlationData.insights_considered}</span></div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px' }}>
                    {correlationData.correlation_points?.map((point, idx) => (
                      <div key={idx} style={{ backgroundColor: '#fef2f2', padding: '16px', border: '1px solid #fee2e2', borderRadius: '8px', color: '#374151', fontSize: '14px', display: 'flex', alignItems: 'flex-start' }}>
                        <span style={{ color: '#E23744', fontSize: '20px', marginRight: '12px' }}>✨</span>
                        <span>{point}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div style={{ marginTop: '48px', textAlign: 'center', color: '#9ca3af', fontSize: '10px', borderTop: '1px solid #e5e7eb', paddingTop: '16px' }}>
                Generated securely by Zomato Data Nexus
              </div>
            </div>
          </div>
        </div>

      </div>
    </>
  );
}