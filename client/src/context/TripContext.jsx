import React, { createContext, useContext, useState, useCallback } from 'react';
import { api } from '../services/api';
import confetti from 'canvas-confetti';

const TripContext = createContext(null);

export const TripProvider = ({ children }) => {
  const [trips, setTrips] = useState([]);
  const [activeTrip, setActiveTrip] = useState(null);
  const [loadingTrips, setLoadingTrips] = useState(false);
  const [loadingActive, setLoadingActive] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      // safe fallback
    }
  };

  const fetchTrips = useCallback(async (params = {}) => {
    setLoadingTrips(true);
    try {
      const data = await api.getTrips(params);
      setTrips(data.trips || []);
      return data.trips;
    } catch (err) {
      console.error('Failed to load trips:', err);
      showToast(err.message, 'error');
      return [];
    } finally {
      setLoadingTrips(false);
    }
  }, [showToast]);

  const fetchTripById = useCallback(async (id) => {
    setLoadingActive(true);
    try {
      const data = await api.getTrip(id);
      setActiveTrip(data);
      return data;
    } catch (err) {
      console.error('Failed to load active trip:', err);
      showToast(err.message, 'error');
      return null;
    } finally {
      setLoadingActive(false);
    }
  }, [showToast]);

  return (
    <TripContext.Provider
      value={{
        trips,
        activeTrip,
        loadingTrips,
        loadingActive,
        toast,
        setToast,
        showToast,
        triggerConfetti,
        fetchTrips,
        fetchTripById,
        setActiveTrip
      }}
    >
      {children}
    </TripContext.Provider>
  );
};

export const useTrips = () => useContext(TripContext);
