import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Search, Menu, X, LogOut, Bell, MessageSquare, Plus, Sun, Moon, Briefcase, Shield } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getUnreadCount, subscribeToNotifications } from '../lib/notifications';
import { isTalent } from '../lib/profileTypes';
import { useI18n } from '../i18n/I18nContext';
import LanguageSwitch from '../i18n/LanguageSwitch';
import Logo from './Logo';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, logout, isAdmin } = useAuth();
  const { resolvedTheme, toggle } = useTheme();
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) { setUnread(0); return; }
    getUnreadCount(user.id).then(setUnread).catch(() => {});
  }, [user, location.pathname]);

  useEffect(() => {
    if (!user) return;
    return subscribeToNotifications(user.id, () => setUnread(n => n + 1));
  }, [user]);

  useEffect(() => { setMenuOpen(false); }, [location.pathname, location.search]);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [menuOpen]);

  const navLinks = [
    { to: '/services', label: t('Services') },
    { to: '/jobs', label: t('Jobs') },
    { to: '/people', label: t('People') },
    { to: '/projects', label: t('Projects') },
  ];

  // Talents publish services; clients post jobs.
  const postAction = isTalent(profile?.type)
    ? { to: '/services/new', label: t('Offer a service') }
    : { to: '/jobs/new', label: t('Post a job') };

  function handleSearch(e) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    navigate(`/search?q=${encodeURIComponent(q)}`);
    setSearchQuery('');
  }

  function handleLogout() {
    logout();
    navigate('/');
  }

  const iconBtn = 'relative w-10 h-10 items-center justify-center rounded-xl text-text-secondary hover:text-cream hover:bg-surface-alt';
  const bellLabel = unread ? t('Notifications ({n} unread)', { n: unread }) : t('Notifications');

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 bg-card border-b border-border pt-[env(safe-area-inset-top,0px)]">
        <div className="max-w-[1280px] mx-auto h-14 lg:h-16 px-4 lg:px-8 flex items-center gap-3 lg:gap-6">
          <Link to="/" aria-label="Jokkoo" className="shrink-0"><Logo /></Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label={t('Main navigation')}>
            {navLinks.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => `px-3 py-2 rounded-lg text-[14px] font-semibold ${isActive ? 'text-terra' : 'text-text-secondary hover:text-cream'}`}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <form onSubmit={handleSearch} role="search" className="hidden lg:block relative flex-1 max-w-[360px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={t('Services, people, jobs...')}
              aria-label={t('Search people, projects and jobs')}
              className="w-full h-10 pl-9 pr-3 bg-surface-alt border border-transparent rounded-xl text-[14px] text-cream placeholder:text-muted focus:outline-none focus:border-terra focus:bg-card"
            />
          </form>

          <div className="ml-auto flex items-center gap-1">
            {/* Phones: search has its own page, navigation is in the tab bar. */}
            <Link to="/search" aria-label={t('Search')} className={`${iconBtn} flex lg:hidden`}>
              <Search className="w-5 h-5" />
            </Link>

            <div className="hidden lg:flex items-center gap-1">
              <LanguageSwitch />
              <button onClick={toggle} className={`${iconBtn} flex`} aria-label={t('Toggle theme')}>
                {resolvedTheme === 'dark' ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
              </button>
            </div>

            {user ? (
              <>
                <Link to="/notifications" aria-label={bellLabel} className={`${iconBtn} flex`}>
                  <Bell className="w-5 h-5" />
                  {unread > 0 && <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-card" />}
                </Link>
                <Link to="/messages" aria-label={t('Messages')} className={`${iconBtn} hidden lg:flex`}>
                  <MessageSquare className="w-5 h-5" />
                </Link>
                <Link to="/contracts" aria-label={t('Missions')} title={t('Missions')} className={`${iconBtn} hidden lg:flex`}>
                  <Briefcase className="w-5 h-5" />
                </Link>
                {isAdmin && (
                  <Link to="/admin" aria-label={t('Moderation')} title={t('Moderation')} className={`${iconBtn} hidden lg:flex`}>
                    <Shield className="w-5 h-5" />
                  </Link>
                )}
                <Link to={postAction.to} className="hidden lg:inline-flex items-center gap-1.5 h-10 ml-1 px-4 rounded-full  bg-terra hover:bg-terra-dark text-on-accent text-[13px] font-bold">
                  <Plus className="w-4 h-4" /> {postAction.label}
                </Link>
                <Link to="/dashboard" aria-label={t('Dashboard')} className="hidden lg:flex ml-1 w-9 h-9 rounded-full bg-terra/15 text-terra items-center justify-center text-[13px] font-bold">
                  {(profile?.name || user.email)?.[0]?.toUpperCase() || 'U'}
                </Link>
                <button onClick={handleLogout} aria-label={t('Log out')} title={t('Log out')} className={`${iconBtn} hidden lg:flex`}>
                  <LogOut className="w-[18px] h-[18px]" />
                </button>
              </>
            ) : (
              <div className="hidden lg:flex items-center gap-2 ml-1">
                <Link to="/login" className="h-10 inline-flex items-center px-3 text-[14px] font-semibold text-cream hover:text-terra">{t('Log in')}</Link>
                <Link to="/signup" className="h-10 inline-flex items-center px-4 rounded-full  bg-terra hover:bg-terra-dark text-on-accent text-[14px] font-bold">{t('Sign up')}</Link>
              </div>
            )}

            <button className={`${iconBtn} flex lg:hidden`} aria-label={t('Menu')} aria-expanded={menuOpen} onClick={() => setMenuOpen(o => !o)}>
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Phone menu: what does not fit in the tab bar. */}
      {menuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[var(--nav-h)] bottom-[var(--tab-h)] z-40 bg-brand overflow-y-auto overscroll-contain px-4 py-4">
          {user && (
            <Link to={postAction.to} className="flex items-center justify-center gap-2 min-h-[48px] rounded-full  bg-terra text-on-accent text-[15px] font-bold">
              <Plus className="w-5 h-5" /> {postAction.label}
            </Link>
          )}
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {[
              { to: '/people', label: t('People') },
              { to: '/projects', label: t('Projects') },
              ...(user ? [
                { to: '/contracts', label: t('Missions') },
                { to: '/dashboard/create', label: t('Add a project to my portfolio') },
                { to: '/dashboard/settings', label: t('Settings') },
                ...(isAdmin ? [{ to: '/admin', label: t('Moderation') }] : []),
              ] : []),
              { to: '/how-it-works', label: t('How it works') },
              { to: '/help', label: t('Help Center') },
            ].map(link => (
              <li key={link.to}>
                <Link to={link.to} className={`flex items-center min-h-[52px] text-[16px] font-semibold ${location.pathname === link.to ? 'text-terra' : 'text-cream'}`}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <LanguageSwitch />
            <button onClick={toggle} className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-xl border border-border text-[14px] text-cream">
              {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              {resolvedTheme === 'dark' ? t('Light mode') : t('Dark mode')}
            </button>
          </div>
          <div className="mt-5">
            {user ? (
              <button onClick={handleLogout} className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl border border-border text-[15px] font-semibold text-cream">
                <LogOut className="w-4 h-4" /> {t('Log out')}
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" className="inline-flex items-center justify-center min-h-[48px] rounded-xl border border-border text-[15px] font-semibold text-cream">{t('Log in')}</Link>
                <Link to="/signup" className="inline-flex items-center justify-center min-h-[48px] rounded-full  bg-terra text-on-accent text-[15px] font-bold">{t('Sign up')}</Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Spacer for the fixed bar */}
      <div className="h-[var(--nav-h)]" />
    </>
  );
}
