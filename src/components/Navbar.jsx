import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Menu, X, LogOut, Bell, MessageSquare, Plus, Sun, Moon, Briefcase, Shield } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getUnreadCount, subscribeToNotifications } from '../lib/notifications';
import { useI18n } from '../i18n/I18nContext';
import LanguageSwitch from '../i18n/LanguageSwitch';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, logout, isAdmin } = useAuth();
  const { resolvedTheme, toggle } = useTheme();
  const { t } = useI18n();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [unread, setUnread] = useState(0);

  // Unread notification count: refreshed on every page change and live when
  // a new notification arrives.
  useEffect(() => {
    if (!user) { setUnread(0); return; }
    getUnreadCount(user.id).then(setUnread).catch(() => {});
  }, [user, location.pathname]);

  // Close the mobile menu whenever the page changes (back button included).
  useEffect(() => { setMobileOpen(false); }, [location.pathname, location.search]);

  // Stop the page behind the open menu from scrolling.
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [mobileOpen]);

  useEffect(() => {
    if (!user) return;
    return subscribeToNotifications(user.id, () => setUnread(n => n + 1));
  }, [user]);

  const navLinks = [
    { to: '/', label: t('Discover') },
    { to: '/jobs', label: t('Jobs') },
    { to: '/projects', label: t('Projects') },
    { to: '/people', label: t('People') },
    { to: '/community', label: t('Community') },
  ];

  function handleSearch(e) {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  }

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-40 flex justify-center pt-[calc(0.75rem+env(safe-area-inset-top,0px))] px-3 md:pt-5 md:px-5">
        <div className="w-full max-w-[1320px] bg-cream/[0.06] backdrop-blur-3xl border border-cream/[0.12] rounded-2xl pl-3 pr-1.5 md:px-6 lg:px-8 shadow-[inset_0_1px_0_rgba(245,240,232,0.1),0_8px_32px_rgba(0,0,0,0.5)]">
          <div className="flex items-center justify-between h-[56px]">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-terra rounded-xl flex items-center justify-center">
                <span className="text-white text-[13px] font-extrabold">J</span>
              </div>
              <span className="text-[16px] font-bold text-cream tracking-tight">Jokkoo</span>
            </Link>

            {/* Nav Links */}
            <div className="hidden lg:flex items-center gap-0.5">
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`relative px-4 py-2 text-[13px] font-medium rounded-xl transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                    location.pathname === link.to
                      ? 'text-cream bg-card/[0.06]'
                      : 'text-text-secondary hover:text-cream'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Right */}
            <div className="hidden lg:flex items-center gap-2">
              <form onSubmit={handleSearch} role="search" className="relative hidden xl:block">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-secondary" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={t('Search')}
                  aria-label={t('Search people, projects and jobs')}
                  className="w-[170px] focus:w-[220px] transition-all pl-8 pr-3 py-1.5 bg-card/[0.06] border border-border rounded-xl text-[12px] text-cream placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-terra/30"
                />
              </form>
              <LanguageSwitch />
              <button
                onClick={toggle}
                className="p-2 text-text-secondary hover:text-cream rounded-xl hover:bg-card/[0.04] transition-all duration-300"
                aria-label={t('Toggle theme')}
              >
                {resolvedTheme === 'dark' ? <Sun className="w-[17px] h-[17px]" /> : <Moon className="w-[17px] h-[17px]" />}
              </button>
              {user ? (
                <>
                  <Link
                    to="/dashboard/create"
                    className="flex items-center gap-1.5 px-4 py-2 text-[12px] font-bold text-cream bg-terra/80 rounded-xl btn-glass shadow-terra transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:shadow-terra-lg hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t('Post')}
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" title={t('Moderation')} aria-label={t('Moderation')} className="p-2 text-text-secondary hover:text-cream rounded-xl hover:bg-card/[0.04] transition-all duration-300">
                      <Shield className="w-[17px] h-[17px]" />
                    </Link>
                  )}
                  <Link to="/contracts" title={t('Missions')} aria-label={t('Missions')} className="p-2 text-text-secondary hover:text-cream rounded-xl hover:bg-card/[0.04] transition-all duration-300">
                    <Briefcase className="w-[17px] h-[17px]" />
                  </Link>
                  <Link to="/messages" aria-label={t('Messages')} className="p-2 text-text-secondary hover:text-cream rounded-xl hover:bg-card/[0.04] transition-all duration-300">
                    <MessageSquare className="w-[17px] h-[17px]" />
                  </Link>
                  <Link to="/notifications" aria-label={unread ? t('Notifications ({n} unread)', { n: unread }) : t('Notifications')} className="relative p-2 text-text-secondary hover:text-cream rounded-xl hover:bg-card/[0.04] transition-all duration-300">
                    <Bell className="w-[17px] h-[17px]" />
                    {unread > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-terra rounded-full" />}
                  </Link>
                  <div className="flex items-center gap-2 ml-1 pl-3 border-l border-border">
                    <Link to="/dashboard" className="w-7 h-7 bg-terra rounded-lg flex items-center justify-center">
                      <span className="text-white text-[10px] font-bold">{(profile?.name || user.email)?.[0]?.toUpperCase() || 'U'}</span>
                    </Link>
                    <button onClick={handleLogout} aria-label={t('Log out')} title={t('Log out')} className="p-1.5 text-text-secondary hover:text-terra transition-colors duration-300">
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Link to="/login" className="px-4 py-2 text-[13px] font-medium text-text-secondary hover:text-cream transition-colors duration-300">
                    {t('Log in')}
                  </Link>
                  <Link
                    to="/signup"
                    className="px-5 py-2 text-[12px] font-bold text-cream bg-terra/80 rounded-xl btn-glass shadow-terra transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:shadow-terra-lg hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {t('Get started')}
                  </Link>
                </>
              )}
            </div>

            {/* Mobile: the two things people check most, then the menu. */}
            <div className="flex lg:hidden items-center">
              {user && (
                <>
                  <Link to="/messages" aria-label={t('Messages')} className="w-11 h-11 flex items-center justify-center text-text-secondary hover:text-cream rounded-xl">
                    <MessageSquare className="w-5 h-5" />
                  </Link>
                  <Link to="/notifications" aria-label={unread ? t('Notifications ({n} unread)', { n: unread }) : t('Notifications')} className="relative w-11 h-11 flex items-center justify-center text-text-secondary hover:text-cream rounded-xl">
                    <Bell className="w-5 h-5" />
                    {unread > 0 && <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-terra rounded-full" />}
                  </Link>
                </>
              )}
              <button className="w-11 h-11 flex items-center justify-center text-cream rounded-xl" aria-label={t('Menu')} aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 bg-brand flex flex-col px-5 pt-[calc(1rem+env(safe-area-inset-top,0px))] pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] overflow-y-auto overscroll-contain"
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <LanguageSwitch />
                <button
                  onClick={toggle}
                  className="w-11 h-11 flex items-center justify-center text-text-secondary hover:text-cream rounded-xl"
                  aria-label={t('Toggle theme')}
                >
                  {resolvedTheme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
              </div>
              <button className="w-11 h-11 flex items-center justify-center text-cream" aria-label={t('Close')} onClick={() => setMobileOpen(false)}>
                <X className="w-6 h-6" />
              </button>
            </div>
            <form
              onSubmit={e => { handleSearch(e); setMobileOpen(false); }}
              role="search"
              className="relative"
            >
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
              <input
                type="search"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={t('Search people, projects and jobs')}
                className="w-full pl-10 pr-4 py-3 bg-card/[0.06] border border-border rounded-xl text-[14px] text-cream placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-terra/30"
              />
            </form>
            <div className="flex-1 flex flex-col gap-0.5 py-6">
              {[...navLinks, ...(user ? [
                { to: '/dashboard', label: t('Dashboard') },
                { to: '/dashboard/settings', label: t('Settings') },
                { to: '/contracts', label: t('Missions') },
                { to: '/messages', label: t('Messages') },
                { to: '/notifications', label: unread ? `${t('Notifications')} (${unread})` : t('Notifications') },
                ...(isAdmin ? [{ to: '/admin', label: t('Moderation') }] : []),
              ] : [])].map((link, i) => (
                <motion.div
                  key={link.to}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03, duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
                >
                  <Link
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className={`block py-2.5 text-[22px] font-bold tracking-tight transition-colors ${
                      location.pathname === link.to ? 'text-terra' : 'text-cream opacity-75 hover:opacity-100'
                    }`}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </div>
            <div className="pt-6 border-t border-border">
              {user ? (
                <div className="flex gap-3">
                  <Link to="/dashboard/create" onClick={() => setMobileOpen(false)} className="flex-1 flex items-center justify-center gap-1.5 py-3 text-[14px] font-bold text-cream bg-terra rounded-xl">
                    <Plus className="w-4 h-4" />
                    {t('Post')}
                  </Link>
                  <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="flex-1 flex items-center justify-center gap-1.5 py-3 text-[14px] font-medium text-terra rounded-xl border border-border">
                    <LogOut className="w-4 h-4" />
                    {t('Log out')}
                  </button>
                </div>
              ) : (
                <div className="flex gap-3">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 py-3 text-[14px] font-medium text-center text-cream rounded-xl border border-border">
                    {t('Log in')}
                  </Link>
                  <Link to="/signup" onClick={() => setMobileOpen(false)} className="flex-1 py-3 text-[14px] font-bold text-center text-cream bg-terra rounded-xl">
                    {t('Get started')}
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spacer */}
      <div className="h-[var(--nav-h)]" />
    </>
  );
}
