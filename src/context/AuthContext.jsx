import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { checkIsAdmin } from '../lib/admin';

// Everything on your own profile row except email, which browsers cannot read
// (see supabase/migrations/20261203100000_prelaunch_fixes.sql). Your own email
// comes from the signed-in user instead.
const OWN_PROFILE_COLUMNS =
  'id, name, role, type, bio, location, website, hourly_rate, avatar_url, skills, social, rating, hires, earnings, featured, created_at, updated_at, email_notifications, verified, hidden, price_min, price_max, price_unit';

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
        fetchProfile(session.user.id, session.user.email);
      } else {
        setProfileLoading(false);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
        fetchProfile(session.user.id, session.user.email);
      } else {
        setUser(null);
        setProfile(null);
        setIsAdmin(false);
        setProfileLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId, email) {
    setProfileLoading(true);
    setProfileError(null);
    const [{ data, error }, admin] = await Promise.all([
      supabase.from('profiles').select(OWN_PROFILE_COLUMNS).eq('id', userId).single(),
      checkIsAdmin(),
    ]);
    setIsAdmin(admin);
    if (data) {
      setProfile({ ...data, email: email || '' });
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
    // With email confirmation on, Supabase answers a sign-up for an address
    // that already has an account with a user that has no identities, and
    // sends no email. Say so instead of waiting for an email that never comes.
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error('User already registered');
    }
    // The profile row is created by a database trigger (handle_new_user) from
    // the name, role and type passed above.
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
      .select(OWN_PROFILE_COLUMNS)
      .single();
    if (error) throw error;
    if (data) setProfile({ ...data, email: user.email || '' });
    return data;
  }

  const value = {
    user,
    profile,
    loading,
    profileLoading,
    profileError,
    refreshProfile: () => user && fetchProfile(user.id, user.email),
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
