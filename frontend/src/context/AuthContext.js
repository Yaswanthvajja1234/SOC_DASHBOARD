import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

// ── Demo users (work WITHOUT backend) ──────────────────────────
const DEMO_USERS = [
  { email: 'analyst@corp.com',  password: 'soc123',   username: 'analyst1',  role: 'analyst' },
  { email: 'admin@corp.com',    password: 'admin123',  username: 'admin',     role: 'admin' },
  { email: 'senior@corp.com',   password: 'soc456',    username: 'senior1',   role: 'senior_analyst' },
];

const demoLogin = (email, password) => {
  const found = DEMO_USERS.find(u => u.email === email && u.password === password);
  if (!found) throw new Error('Invalid credentials');
  const { password: _p, ...userData } = found;
  return { token: 'demo-token-' + Date.now(), user: userData };
};
// ───────────────────────────────────────────────────────────────

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [token, setToken]     = useState(localStorage.getItem('soc_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      // If it's a demo token, restore user from localStorage
      if (token.startsWith('demo-token-')) {
        const saved = localStorage.getItem('soc_user');
        if (saved) setUser(JSON.parse(saved));
        setLoading(false);
        return;
      }
      // Otherwise try real backend
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      axios.get('/api/auth/me')
        .then(res => setUser(res.data))
        .catch(() => logout())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    // 1️⃣ Try real backend first
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      const { token: newToken, user: userData } = res.data;
      localStorage.setItem('soc_token', newToken);
      localStorage.setItem('soc_user', JSON.stringify(userData));
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      setToken(newToken);
      setUser(userData);
      return userData;
    } catch (backendErr) {
      // 2️⃣ Backend not running — fall back to demo credentials
      const { token: demoToken, user: demoUser } = demoLogin(email, password);
      localStorage.setItem('soc_token', demoToken);
      localStorage.setItem('soc_user', JSON.stringify(demoUser));
      setToken(demoToken);
      setUser(demoUser);
      return demoUser;
    }
  };

  const logout = () => {
    localStorage.removeItem('soc_token');
    localStorage.removeItem('soc_user');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
