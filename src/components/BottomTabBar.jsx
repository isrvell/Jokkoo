import { Link, useLocation } from 'react-router-dom';
import { Home, Store, Briefcase, MessageSquare, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';

/**
 * Phone and tablet navigation, fixed at the bottom where thumbs reach.
 * Hidden from 1024px up, where the top bar shows the same links.
 * Its height is --tab-h in index.css.
 */
export default function BottomTabBar() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { t } = useI18n();

  const tabs = [
    { to: '/', label: t('Home'), icon: Home, match: p => p === '/' },
    { to: '/services', label: t('Services'), icon: Store, match: p => p.startsWith('/services') },
    { to: '/jobs', label: t('Jobs'), icon: Briefcase, match: p => p.startsWith('/jobs') },
    { to: '/messages', label: t('Messages'), icon: MessageSquare, match: p => p.startsWith('/messages') },
    user
      ? { to: '/dashboard', label: t('Profile'), icon: User, match: p => p.startsWith('/dashboard') || p === '/contracts' || p === '/notifications' }
      : { to: '/login', label: t('Log in'), icon: User, match: p => p === '/login' || p === '/signup' },
  ];

  return (
    <nav
      aria-label={t('Main navigation')}
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card border-t border-border pb-[env(safe-area-inset-bottom,0px)]"
    >
      <ul className="grid grid-cols-5 h-[58px]">
        {tabs.map(({ to, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={to}>
              <Link
                to={to}
                aria-current={active ? 'page' : undefined}
                className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] ${
                  active ? 'text-cream font-bold' : 'text-text-secondary'
                }`}
              >
                <Icon className="w-[22px] h-[22px]" strokeWidth={active ? 2.4 : 1.8} aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
