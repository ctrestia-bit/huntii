// src/hooks/useMatches.ts

import { useState, useEffect } from 'react';
import { Match } from '../types';
import { subscribeToMatches } from '../services/match.service';
import { useAuth } from './useAuth';

export const useMatches = () => {
  const { user } = useAuth();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeToMatches(user.uid, (data) => {
      setMatches(data);
      setLoading(false);
    });

    return unsubscribe;
  }, [user?.uid]);

  const totalUnread = matches.reduce(
    (acc, m) => acc + (m.unreadCount?.[user?.uid || ''] || 0),
    0
  );

  return { matches, loading, totalUnread };
};
