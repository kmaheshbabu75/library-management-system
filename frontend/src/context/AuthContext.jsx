import { createContext, useContext, useEffect, useState } from 'react';
import { api, setUnauthorizedHandler } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser((prev) => {
        if (prev) setSessionExpired(true);
        return null;
      });
    });

    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    let ignore = false;

    async function loadSession() {
      try {
        const data = await api.getMe();
        if (!ignore) {
          setUser(data.user ?? null);
        }
      } catch {
        if (!ignore) {
          setUser(null);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadSession();
    return () => {
      ignore = true;
    };
  }, []);

  async function login(email, password) {
    const data = await api.login({ email, password });
    setSessionExpired(false);
    setUser(data.user);
    return data.user;
  }

  async function register(name, email, password) {
    return api.register({ name, email, password });
  }

  async function logout() {
    setSessionExpired(false);
    try {
      await api.logout();
    } finally {
      setUser(null);
    }
  }

  function clearSessionExpired() {
    setSessionExpired(false);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionExpired,
        clearSessionExpired,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
