// src/hooks/useAuth.ts
// ─────────────────────────────────────────
// Hook pour accéder à l'état d'authentification partout dans l'app
// ─────────────────────────────────────────

import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { subscribeToAuthState } from '../services/auth.service';

interface AuthState {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
}

export const useAuth = (): AuthState => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return {
    user,
    loading,
    isAuthenticated: !!user,
  };
};
