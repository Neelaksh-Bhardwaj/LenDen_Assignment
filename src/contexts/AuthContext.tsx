import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../lib/api';

type User = {
  id: string;
  email: string;
  full_name?: string;
};

type Session = {
  user: User;
  token: string;
};

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // On mount, validate existing token with backend
  useEffect(() => {
    const token = api.getToken();
    if (token) {
      api.validateToken().then(({ data, error }) => {
        if (data && data.valid) {
          const userSession: Session = {
            user: {
              id: String(data.payload.userId),
              email: data.payload.email,
              full_name: data.payload.fullName,
            },
            token,
          };
          setSession(userSession);
          setUser(userSession.user);
        } else {
          // Invalid token, clear it
          api.setToken(null);
        }
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, []);

  const signUp = async (email: string, password: string, fullName: string) => {
    const { data, error } = await api.register(email, password, fullName);
    
    if (error) {
      return { error: new Error(error) };
    }

    if (data) {
      api.setToken(data.token);
      const userSession: Session = {
        user: {
          id: String(data.userId),
          email: data.email,
          full_name: data.fullName,
        },
        token: data.token,
      };
      setSession(userSession);
      setUser(userSession.user);
      return { error: null };
    }

    return { error: new Error('Registration failed') };
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await api.login(email, password);
    
    if (error) {
      return { error: new Error(error) };
    }

    if (data) {
      api.setToken(data.token);
      const userSession: Session = {
        user: {
          id: String(data.userId),
          email: data.email,
          full_name: data.fullName,
        },
        token: data.token,
      };
      setSession(userSession);
      setUser(userSession.user);
      return { error: null };
    }

    return { error: new Error('Login failed') };
  };

  const signOut = async () => {
    api.setToken(null);
    setSession(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
