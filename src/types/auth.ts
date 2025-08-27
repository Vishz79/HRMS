
export interface User {
  phone: string;
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'supervisor' | 'project_manager' | 'hr_manager' | 'super_admin';
  department: string;
  avatar?: string;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}
