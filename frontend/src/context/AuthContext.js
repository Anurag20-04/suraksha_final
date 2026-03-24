import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('srk_user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('srk_token');
    if (!token) { setLoading(false); return; }
    api.get('/auth/me')
      .then(r => { setUser(r.data.user); localStorage.setItem('srk_user', JSON.stringify(r.data.user)); })
      .catch(() => { localStorage.removeItem('srk_token'); localStorage.removeItem('srk_user'); setUser(null); })
      .finally(() => setLoading(false));
  }, []);

  const save = (token, user) => {
    localStorage.setItem('srk_token', token);
    localStorage.setItem('srk_user', JSON.stringify(user));
    setUser(user);
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    save(data.token, data.user);
    return data.user;
  };

  const register = async (form) => {
    const { data } = await api.post('/auth/register', form);
    save(data.token, data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('srk_token');
    localStorage.removeItem('srk_user');
    setUser(null);
  };

  const refreshUser = async () => {
    const { data } = await api.get('/auth/me');
    setUser(data.user);
    localStorage.setItem('srk_user', JSON.stringify(data.user));
    return data.user;
  };

  return (
    <Ctx.Provider value={{ user, loading, login, register, logout, refreshUser, isLoggedIn: !!user }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
