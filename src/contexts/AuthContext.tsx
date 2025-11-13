import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { User, AuthContextType } from '@/types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('hrms_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(() => {
    const t = localStorage.getItem('hrms_token');
    return t ? String(t).replace(/^Bearer\s+/i, '') : null;
  });
  const navigate = useNavigate();

  // Ensure axios sends cookies (refresh token) by default for same-origin/cross-origin if backend uses cookie-based refresh
  axios.defaults.withCredentials = true;

  // Initialize auth state from localStorage and validate with backend
  useEffect(() => {
    const initializeAuth = async () => {
      const stored = localStorage.getItem('hrms_token');
      
      if (stored && !user) {
        try {
          // sanitize token and set axios default header so requests include it immediately
          const clean = String(stored ?? '').replace(/^Bearer\s+/i, '');
          axios.defaults.headers.common['Authorization'] = `Bearer ${clean}`;
          setToken(clean);
          const response = await axios.get('http://localhost:5000/profile');
          
          const userData = {
            email: response.data.user?.email || '',
            role: response.data.user?.role || '',
            name: response.data.user?.name || '',
          };
          
          setUser(userData);
          localStorage.setItem('hrms_user', JSON.stringify(userData));
        } catch (err) {
          console.error('Session validation failed:', err);
          logout();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setError(null);
    try {
      const response = await axios.post('http://localhost:5000/login', {
        email,
        password
      }, {
        timeout: 8000, // fail fast if backend not responding
      });
      
      if (response.data.access_token) {
        const userData = {
          email: response.data.user.email,
          role: response.data.user.role,
          name: response.data.user.name || email.split('@')[0],
        };
        
        setUser(userData);
        // store raw token and set axios default header immediately
        localStorage.setItem('hrms_token', response.data.access_token);
        const clean = String(response.data.access_token).replace(/^Bearer\s+/i, '');
        setToken(clean);
        axios.defaults.headers.common['Authorization'] = `Bearer ${clean}`;
        localStorage.setItem('hrms_user', JSON.stringify(userData));
        return true;
      }
      return false;
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || 'Invalid email or password');
      return false;
    }
  };

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('hrms_token');
    localStorage.removeItem('hrms_user');
    // remove axios header as well
    try {
      delete axios.defaults.headers.common['Authorization'];
    } catch (e) {}
    navigate('/login');
  }, [navigate]);

  const refreshToken = useCallback(async (): Promise<string | null> => {
    try {
      console.debug('[Auth] attempting token refresh');
      const response = await axios.post('http://localhost:5000/refresh', {}, {
        withCredentials: true,
        timeout: 8000,
      });
      const newToken = response.data?.access_token || response.data?.token || null;
      if (!newToken) {
        throw new Error('No access token in refresh response');
      }
      const clean = String(newToken).replace(/^Bearer\s+/i, '');
      localStorage.setItem('hrms_token', newToken);
      setToken(clean);
      axios.defaults.headers.common['Authorization'] = `Bearer ${clean}`;
      console.debug('[Auth] refresh succeeded');
      return clean;
    } catch (err) {
      console.error('[Auth] refresh failed', err);
      logout();
      return null;
    }
  }, [logout]);

  // Setup axios interceptors
  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(
      config => {
        const token = String(localStorage.getItem('hrms_token') ?? '').replace(/^Bearer\s+/i, '');
        if (token) {
          // axios headers typing can be strict; cast to any for assignment
          (config.headers as any) = config.headers || {};
          (config.headers as any).Authorization = `Bearer ${token}`;
        }
        return config;
      },
      error => Promise.reject(error)
    );

    const responseInterceptor = axios.interceptors.response.use(
      response => response,
      async error => {
        const originalRequest = error.config;
        // If the request already attempted a refresh, don't loop
        if (error.response?.status === 401 && !originalRequest?._retry) {
          originalRequest._retry = true;
          try {
            const newToken = await refreshToken();
            if (newToken) {
              // update default header for subsequent requests
              axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
              originalRequest.headers = originalRequest.headers || {};
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              return axios(originalRequest);
            }
          } catch (refreshError) {
            console.error('[Auth] Token refresh failed during interceptor:', refreshError);
            logout();
          }
        }
        
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, [logout, refreshToken]);

  const value = {
    user,
    login,   // ✅ Always use backend now (no mockLogin)
    logout,
    isAuthenticated: !!user,
    token,
    loading,
    error,
    refreshToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const getEvents = async (token: string) => {
  const res = await fetch("http://localhost:5000/api/events", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.json();
};

export const createEvent = async (token: string, data: any) => {
  const res = await fetch("http://localhost:5000/api/events", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const deleteEvent = async (token: string, id: string) => {
  const res = await fetch(`http://localhost:5000/api/events/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.json();
};


export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
