import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Heart, MessageSquare, UserPlus, Briefcase, Check, FileText, Star, Handshake } from '../components/icons';
import { useAuth } from '../context/AuthContext';
import { getNotifications, markNotificationRead, markAllNotificationsRead, subscribeToNotifications, localizeNotification } from '../lib/notifications';
import { useI18n } from '../i18n/I18nContext';
import { timeAgo } from '../lib/format';

const iconMap = {
  hire: Briefcase,
  like: Heart,
  message: MessageSquare,
  follow: UserPlus,
  proposal: FileText,
  contract: Handshake,
  review: Star,
};

const colorMap = {
  hire: 'bg-blue-900/20 text-blue-400',
  like: 'bg-pink-900/20 text-pink-400',
  message: 'bg-terra/[0.08] text-terra',
  follow: 'bg-purple-900/20 text-purple-400',
  proposal: 'bg-blue-900/20 text-blue-400',
  contract: 'bg-emerald-900/20 text-emerald-400',
  review: 'bg-yellow-900/20 text-yellow-400',
};

function toItem(n) {
  return {
    id: n.id,
    type: n.type,
    title: n.title,
    message: n.message,
    avatar: n.avatar || null,
    time: n.created_at,
    read: n.read,
    link: n.link || '/dashboard',
  };
}

export default function Notifications() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getNotifications(user.id)
      .then(data => setNotifications((data || []).map(toItem)))
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  }, [user]);

  // New notifications appear at the top without a reload.
  useEffect(() => {
    if (!user) return;
    return subscribeToNotifications(user.id, row => {
      if (row.type === 'payment') return;
      setNotifications(prev => (prev.some(n => n.id === row.id) ? prev : [toItem(row), ...prev]));
    });
  }, [user]);

  const unreadCount = notifications.filter(n => !n.read).length;
  // Localize at render time so switching language updates the list.
  const filtered = (filter === 'all' ? notifications : notifications.filter(n => !n.read))
    .map(localizeNotification);

  async function markAllRead() {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    if (user) {
      markAllNotificationsRead(user.id).catch(() => {});
    }
  }

  async function markRead(id) {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    markNotificationRead(id).catch(() => {});
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-brand min-h-screen">
      <div className="max-w-[640px] mx-auto px-5 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-[20px] font-bold text-cream">{t('Notifications')}</h1>
            <p className="text-[13px] text-text-secondary mt-0.5">
              {unreadCount > 0 ? t('{n} unread', { n: unreadCount }) : t('All caught up!')}
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-card border border-border rounded-full text-[12px] font-medium text-cream hover:bg-surface-alt transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              {t('Mark all read')}
            </button>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 mb-5">
          {['all', 'unread'].map(tab => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 rounded-full text-[12px] font-medium transition-all ${
                filter === tab ? 'bg-terra text-on-accent' : 'text-text-secondary hover:text-cream'
              }`}
            >
              {tab === 'all' ? t('All') : t('Unread ({n})', { n: unreadCount })}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="space-y-2">
          {filtered.map(notif => {
            const Icon = iconMap[notif.type] || Bell;
            return (
              <Link
                key={notif.id}
                to={notif.link}
                onClick={() => markRead(notif.id)}
                className={`flex items-start gap-3 p-4 rounded-xl transition-colors ${
                  notif.read ? 'bg-card' : 'bg-card ring-1 ring-terra/20'
                } hover:bg-surface-alt`}
              >
                <div className="flex-shrink-0">
                  {notif.avatar ? (
                    <img loading="lazy" decoding="async" src={notif.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${colorMap[notif.type]}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className={`text-[13px] ${notif.read ? 'text-cream' : 'text-cream font-semibold'}`}>
                        {notif.title}
                      </p>
                      <p className="text-[12px] text-text-secondary mt-0.5">{notif.message}</p>
                    </div>
                    {!notif.read && <div className="w-2 h-2 bg-accent rounded-full mt-1.5 flex-shrink-0" />}
                  </div>
                  <p className="text-[11px] text-text-secondary mt-1.5">{timeAgo(notif.time)}</p>
                </div>
              </Link>
            );
          })}

          {filtered.length === 0 && (
            <div className="text-center py-12">
              <div className="w-14 h-14 bg-card border border-border rounded-full flex items-center justify-center mx-auto mb-3">
                <Bell className="w-6 h-6 text-text-secondary" />
              </div>
              <p className="text-[14px] font-medium text-cream">{t('No notifications')}</p>
              <p className="text-[12px] text-text-secondary mt-1">{t("You're all caught up!")}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
