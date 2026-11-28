import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { checkIsAdmin } from '../lib/admin';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  // True until the signed-in user's profile row has been fetched (or failed to).
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState(null);
  // Only decides whether to show the admin page. The database checks admin
  // rights again on every admin action.
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        fetchProfile(session.user.id);
      } else {
        setProfileLoading(false);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
        fetchProfile(session.user.id);
      } else {
        setUser(null);
        setProfile(null);
        setIsAdmin(false);
        setProfileLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId) {
    setProfileLoading(true);
    setProfileError(null);
    const [{ data, error }, admin] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).single(),
      checkIsAdmin(),
    ]);
    setIsAdmin(admin);
    if (data) {
      setProfile(data);
    } else {
      setProfileError(error || new Error('Profile not found'));
    }
    setProfileLoading(false);
  }

  async function signup({ email, password, name, role, type }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name, role, type } },
    });
    if (error) throw error;

    if (data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        name,
        email,
        role: role || '',
        type: type || 'producer',
      });
    }
    return data;
  }

  async function login({ email, password }) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  }

  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
  }

  async function updateProfile(updates) {
    if (!user) return;
    // Never write to a profile we haven't loaded: the form would be built from
    // empty defaults and the update would blank out the real data.
    if (!profile) throw new Error('Profile not loaded yet');
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single();
    if (error) throw error;
    if (data) setProfile(data);
    return data;
  }

  const value = {
    user,
    profile,
    loading,
    profileLoading,
    profileError,
    refreshProfile: () => user && fetchProfile(user.id),
    signup,
    login,
    logout,
    updateProfile,
    isAuthenticated: !!user,
    isAdmin,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
