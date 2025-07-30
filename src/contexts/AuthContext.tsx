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
  const navigate = useNavigate();

  // Initialize auth state from localStorage and validate with backend
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('hrms_token');
      
      if (token && !user) {
        try {
          const response = await axios.get('http://localhost:5000/profile', {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          const userData = {
            email: response.data.user?.email || '',
            role: response.data.user?.role || '',
            name: response.data.user?.name || '',
            department: response.data.user?.department || '',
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
      });
      
      if (response.data.access_token) {
        const userData = {
          email: response.data.user.email,
          role: response.data.user.role,
          name: response.data.user.name || email.split('@')[0],
          department: response.data.user.department || '',
        };
        
        setUser(userData);
        localStorage.setItem('hrms_token', response.data.access_token);
        localStorage.setItem('hrms_user', JSON.stringify(userData));
        return true;
      }
      return false;
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || 'Login failed. Please try again.');
      return false;
    }
  };

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('hrms_token');
    localStorage.removeItem('hrms_user');
    navigate('/login');
  }, [navigate]);

  const refreshToken = useCallback(async (): Promise<string | null> => {
    try {
      const response = await axios.post('http://localhost:5000/refresh', {}, {
        withCredentials: true
      });
      const newToken = response.data.access_token;
      localStorage.setItem('hrms_token', newToken);
      return newToken;
    } catch (err) {
      logout();
      return null;
    }
  }, [logout]);

  // Setup axios interceptors
  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(
      config => {
        const token = localStorage.getItem('hrms_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      error => Promise.reject(error)
    );

    const responseInterceptor = axios.interceptors.response.use(
      response => response,
      async error => {
        const originalRequest = error.config;
        
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          
          try {
            const newToken = await refreshToken();
            if (newToken) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              return axios(originalRequest);
            }
          } catch (refreshError) {
            console.error('Token refresh failed:', refreshError);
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

  // For development/testing: mock login function
  const mockLogin = async (email: string, password: string): Promise<boolean> => {
    const mockUsers = [
      { email: 'employee@hrms.com', role: 'employee', name: 'John Employee', department: 'Engineering' },
      { email: 'supervisor@hrms.com', role: 'supervisor', name: 'Jane Supervisor', department: 'Engineering' },
      { email: 'pm@hrms.com', role: 'project_manager', name: 'Mike PM', department: 'Product' },
      { email: 'hr@hrms.com', role: 'hr_manager', name: 'Sarah HR', department: 'Human Resources' },
      { email: 'admin@hrms.com', role: 'super_admin', name: 'Admin User', department: 'IT' },
    ];

    const foundUser = mockUsers.find(u => u.email === email);
    if (foundUser && password === 'password') {
      setUser(foundUser);
      localStorage.setItem('hrms_user', JSON.stringify(foundUser));
      return true;
    }
    return false;
  };

  const value = {
    user,
    login: process.env.NODE_ENV === 'development' ? mockLogin : login,
    logout,
    isAuthenticated: !!user,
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

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};