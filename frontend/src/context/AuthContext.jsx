import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

const TOKEN_KEY = 'servicehub_token';
const USER_KEY = 'servicehub_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [vendor, setVendor] = useState(null);
  const [token, setToken] = useState(null);
  const [bootstrapping, setBootstrapping] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    const storedUser = localStorage.getItem(USER_KEY);
    if (storedToken && storedUser) {
      setToken(storedToken);
      try {
        const parsed = JSON.parse(storedUser);
        setUser(parsed.user || null);
        setVendor(parsed.vendor || null);
      } catch {
        localStorage.removeItem(USER_KEY);
      }
    }
    setBootstrapping(false);
  }, []);

  const persistSession = (nextToken, payload) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(
      USER_KEY,
      JSON.stringify({ user: payload.user, vendor: payload.vendor || null })
    );
    setToken(nextToken);
    setUser(payload.user);
    setVendor(payload.vendor || null);
  };

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    persistSession(data.token, { user: data.user, vendor: data.vendor });
    return data;
  };

  const registerCustomer = async (body) => api.post('/auth/register/customer', body);

  const verifyOtp = async (body) => {
    const { data } = await api.post('/auth/verify-otp', body);
    if (data.token) {
      persistSession(data.token, { user: data.user });
    }
    return data;
  };

  const resendOtp = async (body) => api.post('/auth/resend-otp', body);

  const registerVendor = async (body) => {
    const { data } = await api.post('/auth/register/vendor', body);
    persistSession(data.token, { user: data.user, vendor: data.vendor });
    return data;
  };

  const refreshProfile = async () => {
    const { data } = await api.get('/profile');
    setUser(data.user);
    setVendor(data.vendor || null);
    localStorage.setItem(
      USER_KEY,
      JSON.stringify({ user: data.user, vendor: data.vendor || null })
    );
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    setVendor(null);
  };

  const value = useMemo(
    () => ({
      user,
      vendor,
      token,
      bootstrapping,
      isAuthenticated: Boolean(token && user),
      login,
      logout,
      registerCustomer,
      verifyOtp,
      resendOtp,
      registerVendor,
      refreshProfile,
    }),
    [user, vendor, token, bootstrapping]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
