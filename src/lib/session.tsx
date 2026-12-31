import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { api } from './api';
import { supabase } from './supabase';

export type ParentProfile = {
  id: string;
  email: string | null;
  display_name: string | null;
  family_code: string;
};

export type ChildProfile = {
  id: string;
  displayName: string;
  gradeLevel: number;
};

type SessionState = {
  loading: boolean;
  parentToken: string | null;
  parent: ParentProfile | null;
  childToken: string | null;
  child: ChildProfile | null;
  refreshParent: () => Promise<void>;
  signOutParent: () => Promise<void>;
  setChildSession: (token: string, child: ChildProfile) => void;
  clearChild: () => void;
};

const SessionContext = createContext<SessionState | null>(null);

const CHILD_KEY = 'abacus.child';

export function SessionProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [parentToken, setParentToken] = useState<string | null>(null);
  const [parent, setParent] = useState<ParentProfile | null>(null);
  const storedChild = (() => {
    try {
      const stored = sessionStorage.getItem(CHILD_KEY);
      return stored ? JSON.parse(stored) as { token: string; child: ChildProfile } : null;
    } catch {
      return null;
    }
  })();
  const [childToken, setChildToken] = useState<string | null>(storedChild?.token ?? null);
  const [child, setChild] = useState<ChildProfile | null>(storedChild?.child ?? null);

  const inflight = useRef<Promise<void> | null>(null);
  const refreshParent = () => {
    if (inflight.current) return inflight.current;
    inflight.current = (async () => {
      if (!supabase) {
        setParent(null);
        setParentToken(null);
        return;
      }
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token ?? null;
      setParentToken(token);
      if (!token) {
        setParent(null);
        return;
      }
      const boot = await api<{ parent: ParentProfile }>('/api/parent/bootstrap', { method: 'POST', token, body: {} });
      setParent(boot.parent);
    })().finally(() => {
      inflight.current = null;
    });
    return inflight.current;
  };

  useEffect(() => {
    refreshParent().finally(() => setLoading(false));
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange(() => {
      refreshParent().catch(() => setParent(null));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const value = useMemo<SessionState>(() => ({
    loading,
    parentToken,
    parent,
    childToken,
    child,
    refreshParent,
    signOutParent: async () => {
      await supabase?.auth.signOut();
      setParent(null);
      setParentToken(null);
    },
    setChildSession: (token, nextChild) => {
      setChildToken(token);
      setChild(nextChild);
      sessionStorage.setItem(CHILD_KEY, JSON.stringify({ token, child: nextChild }));
    },
    clearChild: () => {
      setChildToken(null);
      setChild(null);
      sessionStorage.removeItem(CHILD_KEY);
    },
  }), [loading, parentToken, parent, childToken, child]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('SessionProvider missing');
  return ctx;
}
