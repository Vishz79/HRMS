
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, AuthContextType } from '@/types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock users for demonstration
const mockUsers: User[] = [
  { id: '1', name: 'John Employee', email: 'employee@hrms.com', role: 'employee', department: 'Engineering' },
  { id: '2', name: 'Jane Supervisor', email: 'supervisor@hrms.com', role: 'supervisor', department: 'Engineering' },
  { id: '3', name: 'Mike PM', email: 'pm@hrms.com', role: 'project_manager', department: 'Product' },
  { id: '4', name: 'Sarah HR', email: 'hr@hrms.com', role: 'hr_manager', department: 'Human Resources' },
  { id: '5', name: 'Admin User', email: 'admin@hrms.com', role: 'super_admin', department: 'IT' },
];

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('hrms_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (email: string, password: string): Promise<boolean> => {
    // Mock authentication - in real app, this would be an API call
    const foundUser = mockUsers.find(u => u.email === email);
    if (foundUser && password === 'password') {
      setUser(foundUser);
      localStorage.setItem('hrms_user', JSON.stringify(foundUser));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('hrms_user');
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      isAuthenticated: !!user
    }}>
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
