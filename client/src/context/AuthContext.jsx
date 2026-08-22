import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, getToken, setToken, removeToken } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setStats(null);
      setLoading(false);
      return;
    }

    try {
      const data = await api.getMe();
      setUser(data.user);
      setStats(data.stats);
    } catch (err) {
      console.warn('Session expired or invalid:', err.message);
      removeToken();
      setUser(null);
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const login = async (email, password) => {
    const data = await api.login({ email, password });
    setToken(data.token);
    setUser(data.user);
    await fetchCurrentUser();
    return data;
  };

  const register = async (userData) => {
    const data = await api.register(userData);
    setToken(data.token);
    setUser(data.user);
    await fetchCurrentUser();
    return data;
  };

  const logout = () => {
    removeToken();
    setUser(null);
    setStats(null);
  };

  const updateProfile = async (profileData) => {
    const res = await api.updateProfile(profileData);
    setUser(res.user);
    return res;
  };

  // 1-Click Demo Login
  const demoLogin = async (type = 'traveler') => {
    if (type === 'admin') {
      return await login('admin@globetrotter.com', 'admin123');
    } else {
      return await login('traveler@globetrotter.com', 'travel123');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        stats,
        loading,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        updateProfile,
        refreshProfile: fetchCurrentUser,
        demoLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
