export interface User {
  email: string;
  role: string;
  name: string;
  department: string;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  refreshToken?: () => Promise<string | null>;
}