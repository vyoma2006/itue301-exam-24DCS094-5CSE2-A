import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('medislot-auth')) || { user: null, token: null };
    } catch {
      return { user: null, token: null };
    }
  });

  const login = ({ user, token }) => {
    const next = { user, token };
    setAuth(next);
    localStorage.setItem('medislot-auth', JSON.stringify(next));
  };

  const logout = () => {
    setAuth({ user: null, token: null });
    localStorage.removeItem('medislot-auth');
  };

  const value = { user: auth.user, token: auth.token, role: auth.user?.role ?? null, login, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
