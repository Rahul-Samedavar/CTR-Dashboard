import React, { createContext, useState, useContext } from 'react';

// 1. Create the Context
const DataContext = createContext();

// 2. Create a bulletproof custom hook
export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider. Check your App.jsx wrapper.');
  }
  return context;
};

// 3. The Provider Component
export const DataProvider = ({ children }) => {
  const API_BASE_URL = 'http://localhost:8000'; 

  const [restaurants, setRestaurants] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [insights, setInsights] = useState([]);
  
  const [totalReviews, setTotalReviews] = useState(0);
  const [selectedReviewCount, setSelectedReviewCount] = useState(0);
  const [insightCount, setInsightCount] = useState(0);

  const [loadingInsights, setLoadingInsights] = useState(false);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [loadingRestaurants, setLoadingRestaurants] = useState(false);

  const fetchInsights = async () => {
    setLoadingInsights(true);
    try {
      const res = await fetch(`${API_BASE_URL}/few-insights`);
      const data = await res.json();
      setInsights(data.selected_insights || []);
      setInsightCount(data.count || 0);
    } catch (error) {
      console.error("Failed to fetch insights", error);
    } finally {
      setLoadingInsights(false);
    }
  };

  const fetchRestaurants = async () => {
    setLoadingRestaurants(true);
    try {
      const res = await fetch(`${API_BASE_URL}/restaurants`);
      const data = await res.json();
      setRestaurants(data.restaurants || []);
      return data.restaurants || [];
    } catch (error) {
      console.error("Failed to fetch restaurants", error);
      return [];
    } finally {
      setLoadingRestaurants(false);
    }
  };

  const fetchReviews = async (restaurantId, filterType) => {
    if (!restaurantId) return;
    setLoadingReviews(true);
    setReviews([]); 
    
    try {
      const endpoint = filterType === 'few' 
        ? `${API_BASE_URL}/restaurants/${restaurantId}/get-few-reviews` 
        : `${API_BASE_URL}/restaurants/${restaurantId}/reviews`;
        
      const res = await fetch(endpoint);
      const data = await res.json();
      
      if (filterType === 'few') {
        setReviews(data.selected_reviews || []);
        setTotalReviews(data.total_reviews || 0);
        setSelectedReviewCount(data.selected_count || 0);
      } else {
        setReviews(data.reviews || []);
        setTotalReviews(data.total_reviews || 0);
        setSelectedReviewCount(data.reviews?.length || 0);
      }
    } catch (error) {
      console.error("Failed to fetch reviews", error);
    } finally {
      setLoadingReviews(false);
    }
  };

  return (
    <DataContext.Provider value={{
      restaurants, reviews, insights,
      totalReviews, selectedReviewCount, insightCount,
      loadingInsights, loadingReviews, loadingRestaurants,
      fetchInsights, fetchRestaurants, fetchReviews
    }}>
      {children}
    </DataContext.Provider>
  );
};