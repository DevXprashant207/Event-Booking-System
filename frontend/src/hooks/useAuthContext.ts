import { createContext } from 'react';
import type { User } from '@/types/api';

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  authError: string | null;
  register: (input: { name: string; email: string; password: string }) => Promise<void>;
  login: (input: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

// Separate context file keeps Fast Refresh happy and avoids circular imports.
export const AuthContext = createContext<AuthContextType | undefined>(undefined);
