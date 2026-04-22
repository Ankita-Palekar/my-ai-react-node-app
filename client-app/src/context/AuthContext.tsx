import { createContext, useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../store/store';
import { clearCart } from '../store/cartSlice';

interface AuthContextValue {
  userId: number | null;
  userEmail: string;
  login: (id: number, email: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<number | null>(() => {
    const s = localStorage.getItem('userId');
    return s ? Number(s) : null;
  });
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem('userEmail') ?? '');

  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const login = (id: number, email: string) => {
    localStorage.setItem('userId', String(id));
    localStorage.setItem('userEmail', email);
    setUserId(id);
    setUserEmail(email);
    navigate('/');
  };

  const logout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('userEmail');
    dispatch(clearCart());
    setUserId(null);
    setUserEmail('');
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ userId, userEmail, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
