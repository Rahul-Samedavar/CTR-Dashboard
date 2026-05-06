import React, { useState, useEffect } from 'react';
import { Lightbulb, Star, BrainCircuit, Loader2 } from 'lucide-react';
import { useData } from './context/DataContext';
import Modal from '../components/Modal';

export default function AggregatedData() {
  const [aggMode, setAggMode] = useState('insights'); // 'insights' | 'reviews'
  const [selectedRestaurantId, setSelectedRestaurantId] = useState('');
  const [reviewFilter, setReviewFilter] = useState('few'); // 'all' | 'few'
  const [showCorrelation, setShowCorrelation] = useState(false);

  const {
    restaurants, reviews, insights,
    totalReviews, selectedReviewCount, insightCount,
    loadingInsights, loadingReviews,
    fetchInsights, fetchRestaurants, fetchReviews
  } = useData();

  // Lifecycle Fetches
  useEffect(() => {
    if (aggMode === 'insights') fetchInsights();
  }, [aggMode]);

  useEffect(() => {
    if (aggMode === 'reviews') {
      fetchRestaurants().then(rests => {
        if (rests.length > 0 && !selectedRestaurantId) setSelectedRestaurantId(rests[0].id);
      });
    }
  }, [aggMode]);

  useEffect(() => {
    if (aggMode === 'reviews' && selectedRestaurantId) {
      fetchReviews(selectedRestaurantId, reviewFilter);
    }
  }, [selectedRestaurantId, reviewFilter]);

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Mode Toggle */}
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
        
        {/* === INSIGHTS MODE === */}
        {aggMode === 'insights' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">Aggregated Representative Insights</h3>
              {!loadingInsights && (
                <span className="bg-red-50 text-[#E23744] px-3 py-1 rounded-full text-sm font-semibold border border-red-100">
                  Showing {insightCount} representative insights
                </span>
              )}
            </div>

            {loadingInsights ? (
              <div className="flex justify-center p-12 text-gray-500"><Loader2 className="w-8 h-8 animate-spin mr-2" /> Extracting insights...</div>
            ) : insights.length === 0 ? (
              <div className="text-gray-500 text-center p-8">No insights found. Check DB.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {insights.map((insight, idx) => (
                  <div key={idx} className="p-4 border rounded-lg bg-red-50 border-red-100 flex items-start">
                    <Lightbulb className="w-5 h-5 text-[#E23744] mt-1 mr-3 flex-shrink-0" />
                    <p className="text-gray-800 font-medium">{insight}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* === REVIEWS MODE === */}
        {aggMode === 'reviews' && (
          <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center pb-4 border-b gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <select 
                  value={selectedRestaurantId}
                  onChange={(e) => setSelectedRestaurantId(e.target.value)}
                  className="border-gray-300 rounded-md border p-2 focus:ring-[#E23744] focus:border-[#E23744]"
                >
                  <option value="" disabled>Select a restaurant...</option>
                  {restaurants.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>

                <div className="bg-gray-100 p-1 rounded-md flex">
                  <button onClick={() => setReviewFilter('all')} className={`px-3 py-1 rounded text-sm font-medium transition ${reviewFilter === 'all' ? 'bg-white shadow text-gray-800' : 'text-gray-500'}`}>All Reviews</button>
                  <button onClick={() => setReviewFilter('few')} className={`px-3 py-1 rounded text-sm font-medium transition flex items-center ${reviewFilter === 'few' ? 'bg-white shadow text-[#E23744]' : 'text-gray-500'}`}>
                    <BrainCircuit className="w-3 h-3 mr-1" /> AI Representatives
                  </button>
                </div>
              </div>

              <button 
                onClick={() => setShowCorrelation(true)}
                disabled={!selectedRestaurantId || reviews.length === 0}
                className="flex items-center space-x-2 px-4 py-2 bg-[#E23744] text-white rounded-lg hover:bg-red-700 font-medium transition shadow-sm disabled:opacity-50"
              >
                <BrainCircuit className="w-4 h-4" /> <span>Run Correlation Analysis</span>
              </button>
            </div>

            {/* Counts Display */}
            {!loadingReviews && (
               <div className="text-sm font-medium text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-200 inline-block">
                 Showing <span className="text-[#E23744] font-bold">{selectedReviewCount}</span> representative reviews out of <span className="text-gray-900 font-bold">{totalReviews}</span> total reviews
               </div>
            )}

            {/* Review List */}
            {loadingReviews ? (
              <div className="flex justify-center p-12 text-gray-500"><Loader2 className="w-8 h-8 animate-spin mr-2" /> Fetching reviews...</div>
            ) : reviews.length === 0 ? (
              <div className="text-gray-500 text-center p-8">No reviews found.</div>
            ) : (
              <div className="grid grid-cols-1 gap-4 mt-4">
                {reviews.map(review => (
                  <div key={review.id} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition bg-white">
                    <div className="flex justify-between mb-2">
                      <span className="font-bold text-gray-800">{review.user_name}</span>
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

      <Modal isOpen={showCorrelation} onClose={() => setShowCorrelation(false)} title={<span><BrainCircuit className="inline w-5 h-5 mr-2 text-[#E23744]"/> Correlation Analysis</span>}>
        <div className="prose prose-red max-w-none bg-red-50 p-6 rounded-lg border border-red-100">
          <p>Analyzing correlation between aggregated insights and the selected representative reviews...</p>
        </div>
      </Modal>
    </div>
  );
}