import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('traceback_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [notifications, setNotifications] = useState([]);

  const logout = useCallback(() => {
    localStorage.removeItem('traceback_user');
    setUser(null);
    setNotifications([]);
  }, []);

  const refreshProfile = useCallback(async () => {
    const stored = localStorage.getItem('traceback_user');
    if (!stored) return;
    const parsed = JSON.parse(stored);
    if (!parsed?.token) return;

    try {
      const { data } = await api.get('/auth/me');
      const updatedUser = { ...data.user, token: parsed.token };
      localStorage.setItem('traceback_user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      setNotifications(data.notifications || []);
    } catch {
      logout();
    }
  }, [logout]);

  // Immediately fetch notifications whenever user signs in, plus keep them fresh every 15s and on tab focus
  useEffect(() => {
    if (!user?.token) {
      setNotifications([]);
      return;
    }

    refreshProfile();

    const intervalId = setInterval(refreshProfile, 15000);
    const onFocus = () => refreshProfile();
    window.addEventListener('focus', onFocus);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', onFocus);
    };
  }, [user?.token, refreshProfile]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    const { notifications: initialNotifs, ...userData } = data;
    localStorage.setItem('traceback_user', JSON.stringify(userData));
    setUser(userData);
    setNotifications(initialNotifs || []);
    return userData;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    const { notifications: initialNotifs, ...userData } = data;
    localStorage.setItem('traceback_user', JSON.stringify(userData));
    setUser(userData);
    setNotifications(initialNotifs || []);
    return userData;
  };

  const markNotificationsRead = async () => {
    await api.patch('/auth/notifications/read');
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const toggleSaveItem = async (itemId) => {
    const { data } = await api.post(`/auth/saved/${itemId}`);
    if (user) {
      const updated = { ...user, savedItems: data.savedItems };
      localStorage.setItem('traceback_user', JSON.stringify(updated));
      setUser(updated);
    }
    return data.saved;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        notifications,
        refreshProfile,
        markNotificationsRead,
        toggleSaveItem
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
