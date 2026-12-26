import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

const LOCAL_SESSION_KEY = 'gzfc_admin_session';

// Simple username -> role mapping (no Gmail required)
const PRESET_ACCOUNTS = {
  superadmin: {
    password: 'Super@2027',
    role: 'super_admin',
    displayName: 'Super Admin',
  },
  campaign1: {
    password: 'Camp1@2027',
    role: 'campaign',
    displayName: 'Campaign Team 1',
  },
  campaign2: {
    password: 'Camp2@2027',
    role: 'campaign',
    displayName: 'Campaign Team 2',
  },
  campaign3: {
    password: 'Camp3@2027',
    role: 'campaign',
    displayName: 'Campaign Team 3',
  },
  campaign4: {
    password: 'Camp4@2027',
    role: 'campaign',
    displayName: 'Campaign Team 4',
  },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_SESSION_KEY);
      if (saved) {
        setUser(JSON.parse(saved));
        setLoading(false);
        return;
      }
    } catch {
      // ignore storage errors
    }

    supabase.auth.getSession().then(({ data }) => {
      if (data?.session?.user) {
        setUser({
          email: data.session.user.email,
          username: data.session.user.email?.split('@')[0],
          role: 'super_admin',
          displayName: 'Super Admin',
        });
      }
      setLoading(false);
    });
  }, []);

  const login = async (usernameOrEmail, password) => {
    const clean = usernameOrEmail.trim().toLowerCase();

    // 1. Check preset username accounts (superadmin, campaign1..4)
    if (PRESET_ACCOUNTS[clean]) {
      const account = PRESET_ACCOUNTS[clean];
      if (account.password !== password) {
        throw new Error('തെറ്റായ പാസ്‌വേഡ്. ദയവായി വീണ്ടും ശ്രമിക്കുക.');
      }
      const sessionUser = {
        username: clean,
        email: `${clean}@wisdomgvr.local`,
        role: account.role,
        displayName: account.displayName,
      };
      setUser(sessionUser);
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(sessionUser));
      return sessionUser;
    }

    // 2. Fallback to Supabase Auth for any email-based admin account
    const email = clean.includes('@') ? clean : `${clean}@wisdomgvr.local`;
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;

    const sessionUser = {
      email: data.user.email,
      username: clean.split('@')[0],
      role: 'super_admin',
      displayName: 'Super Admin',
    };
    setUser(sessionUser);
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(sessionUser));
    return sessionUser;
  };

  const logout = async () => {
    localStorage.removeItem(LOCAL_SESSION_KEY);
    setUser(null);
    await supabase.auth.signOut().catch(() => {});
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
