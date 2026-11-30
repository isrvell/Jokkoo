import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  RefreshCw, Users, Eye, UserPlus, Activity, Briefcase, Image, Send, FileSignature,
  MessageCircle, Star, Heart, Flag, EyeOff, BadgeCheck, MailWarning, Smartphone,
  Monitor, Tablet, Share2, Link2, UserCheck,
} from 'lucide-react';
import { getAnalytics } from '../../lib/admin';
import { avatarFor, errorText, timeAgo } from '../../lib/format';
import { locale } from '../../i18n/translate';
import { useI18n } from '../../i18n/I18nContext';

// The admin dashboard. All numbers come from one database call,
// admin_analytics(), so the page stays light on slow connections.

const PERIODS = [7, 30, 90];

const SOURCE_LABEL = {
  direct: 'Direct or unknown',
  whatsapp: 'WhatsApp',
  facebook: 'Facebook',
  instagram: 'Instagram',
  google: 'Google',
  tiktok: 'TikTok',
  twitter: 'X (Twitter)',
  linkedin: 'LinkedIn',
  telegram: 'Telegram',
  email: 'Email',
  other: 'Other websites',
};

const DEVICE = {
  mobile: { label: 'Phone', icon: Smartphone },
  tablet: { label: 'Tablet', icon: Tablet },
  desktop: { label: 'Computer', icon: Monitor },
};

const METRICS = [
  { key: 'visitors', label: 'Visitors' },
  { key: 'views', label: 'Page views' },
  { key: 'signups', label: 'Sign-ups' },
];

const nf = n => new Intl.NumberFormat(locale()).format(n || 0);
const pct = (part, total) => (total ? Math.round((100 * part) / total) : 0);

// ---------------------------------------------------------------- Small parts

function Section({ title, children, action }) {
  const { t } = useI18n();
  return (
    <section className="mt-8">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[13px] font-semibold uppercase tracking-wide text-muted">{t(title)}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Kpi({ icon: Icon, label, value, sub }) {
  const { t } = useI18n();
  return (
    <div className="bg-card rounded-2xl p-4">
      <div className="flex items-center gap-1.5 text-[12px] text-muted">
        <Icon className="w-3.5 h-3.5" /> {t(label)}
      </div>
      <div className="text-[24px] font-bold text-cream mt-1 tabular-nums leading-tight">{nf(value)}</div>
      {sub && <div className="text-[11px] text-muted mt-0.5">{sub}</div>}
    </div>
  );
}

function Stat({ icon: Icon, label, value, tone, to, onClick }) {
  const { t } = useI18n();
  const alert = tone === 'alert' && value > 0;
  const body = (
    <>
      <Icon className={`w-4 h-4 shrink-0 ${alert ? 'text-terra' : 'text-muted'}`} />
      <span className="text-[13px] text-muted flex-1 min-w-0">{t(label)}</span>
      <span className={`text-[15px] font-semibold tabular-nums ${alert ? 'text-terra' : 'text-cream'}`}>{nf(value)}</span>
    </>
  );
  const cls = 'flex items-center gap-2.5 px-4 py-3 bg-card rounded-xl';
  if (onClick) return <button type="button" onClick={onClick} className={`${cls} w-full text-left hover:bg-surface-alt`}>{body}</button>;
  if (to) return <Link to={to} className={`${cls} hover:bg-surface-alt`}>{body}</Link>;
  return <div className={cls}>{body}</div>;
}

/** Labelled horizontal bars: sources, devices, pages. */
function BarList({ rows, total, empty }) {
  const { t } = useI18n();
  if (!rows.length) return <p className="text-[13px] text-muted px-1 py-3">{t(empty)}</p>;
  const max = Math.max(...rows.map(r => r.count), 1);
  return (
    <ul className="space-y-2">
      {rows.map(r => (
        <li key={r.key}>
          <div className="flex items-center justify-between gap-3 text-[13px]">
            <span className="flex items-center gap-2 text-cream min-w-0 truncate">{r.icon}{r.label}</span>
            <span className="text-muted tabular-nums shrink-0">
              {nf(r.count)}{total ? <span className="ml-1.5 text-[11px]">{pct(r.count, total)}%</span> : null}
            </span>
          </div>
          <div className="h-1.5 bg-surface rounded-full mt-1 overflow-hidden">
            <div className="h-full bg-accent rounded-full" style={{ width: `${Math.max(2, (100 * r.count) / max)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Daily bars. Tap a bar to see its day and value. */
function DailyChart({ daily }) {
  const { t } = useI18n();
  const [metric, setMetric] = useState('visitors');
  const [picked, setPicked] = useState(null);
  const values = daily.map(d => d[metric] || 0);
  const max = Math.max(...values, 1);
  const total = values.reduce((a, b) => a + b, 0);
  const n = daily.length;
  const gap = n > 60 ? 0.5 : 2;
  const barW = (300 - gap * (n - 1)) / n;
  const dayLabel = d => new Date(`${d}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
  const shown = picked != null ? daily[picked] : null;

  return (
    <div className="bg-card rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-1.5 mb-4">
        {METRICS.map(m => (
          <button
            key={m.key}
            type="button"
            onClick={() => { setMetric(m.key); setPicked(null); }}
            className={`px-3 py-1.5 text-[12px] font-medium rounded-full transition-colors ${
              metric === m.key ? 'bg-terra text-on-accent' : 'bg-surface text-muted hover:text-cream'
            }`}
          >
            {t(m.label)}
          </button>
        ))}
        <span className="ml-auto text-[12px] text-muted tabular-nums">
          {shown
            ? <><span className="text-cream font-semibold">{nf(shown[metric])}</span> · {dayLabel(shown.day)}</>
            : t('Total: {n}', { n: nf(total) })}
        </span>
      </div>
      <svg viewBox="0 0 300 100" preserveAspectRatio="none" className="w-full h-36 block" role="img" aria-label={t(METRICS.find(m => m.key === metric).label)}>
        {daily.map((d, i) => {
          const h = (values[i] / max) * 96;
          const x = i * (barW + gap);
          return (
            <g key={d.day} onClick={() => setPicked(picked === i ? null : i)} className="cursor-pointer">
              <rect x={x} y={0} width={barW + gap} height={100} fill="transparent" />
              <rect
                x={x}
                y={100 - Math.max(h, values[i] ? 1.5 : 0.6)}
                width={barW}
                height={Math.max(h, values[i] ? 1.5 : 0.6)}
                rx={Math.min(1.5, barW / 3)}
                className={picked === i ? 'fill-gold' : values[i] ? 'fill-terra' : 'fill-border-light'}
              >
                <title>{`${dayLabel(d.day)}: ${values[i]}`}</title>
              </rect>
            </g>
          );
        })}
      </svg>
      <div className="flex justify-between text-[11px] text-muted mt-1.5">
        <span>{n ? dayLabel(daily[0].day) : ''}</span>
        <span>{t('Max {n} per day', { n: nf(max) })}</span>
        <span>{n ? dayLabel(daily[n - 1].day) : ''}</span>
      </div>
    </div>
  );
}

const FEED = {
  signup: { icon: UserPlus, text: '{actor} joined Jokkoo', link: f => `/people/${f.id}` },
  job: { icon: Briefcase, text: '{actor} posted a job: {title}', link: f => `/jobs/${f.id}` },
  project: { icon: Image, text: '{actor} added a project: {title}', link: f => `/projects/${f.id}` },
  proposal: { icon: Send, text: '{actor} applied to: {title}', link: f => `/jobs/${f.id}` },
  contract: { icon: FileSignature, text: '{actor} sent an offer: {title}', link: () => null },
  review: { icon: Star, text: '{actor} reviewed {title}', link: f => `/people/${f.id}` },
  report: { icon: Flag, text: '{actor} sent a report', link: () => null },
};

function Feed({ rows }) {
  const { t } = useI18n();
  if (!rows.length) return <div className="text-center py-10 bg-card rounded-2xl text-[13px] text-muted">{t('Nothing yet.')}</div>;
  return (
    <div className="bg-card rounded-2xl divide-y divide-border">
      {rows.map((f, i) => {
        const kind = FEED[f.type];
        if (!kind) return null;
        const Icon = kind.icon;
        const to = kind.link(f);
        const text = t(kind.text, { actor: f.actor || t('Someone'), title: f.title || t('Untitled') });
        return (
          <div key={`${f.type}-${f.id}-${i}`} className="px-4 py-2.5 flex items-center gap-3 text-[13px]">
            <Icon className="w-4 h-4 text-muted shrink-0" />
            {to ? (
              <Link to={to} target="_blank" rel="noreferrer" className="text-cream hover:text-terra min-w-0 truncate flex-1">{text}</Link>
            ) : (
              <span className="text-cream min-w-0 truncate flex-1">{text}</span>
            )}
            <span className="text-[11px] text-muted shrink-0">{timeAgo(f.created_at)}</span>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------- Page

export default function AdminStats({ onOpenTab }) {
  const { t } = useI18n();
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await getAnalytics(days));
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => { load(); }, [load]);

  const toolbar = (
    <div className="flex items-center gap-1.5 flex-wrap">
      {PERIODS.map(p => (
        <button
          key={p}
          type="button"
          onClick={() => setDays(p)}
          className={`px-3 py-1.5 text-[12px] font-medium rounded-full transition-colors ${
            days === p ? 'bg-terra text-on-accent' : 'bg-card text-muted hover:text-cream'
          }`}
        >
          {t('{n} days', { n: p })}
        </button>
      ))}
      <button
        type="button"
        onClick={load}
        disabled={loading}
        aria-label={t('Refresh')}
        className="ml-auto p-2 rounded-full bg-card text-muted hover:text-cream disabled:opacity-50"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
      </button>
    </div>
  );

  if (error) {
    const missing = /admin_analytics|function|schema cache/i.test(error);
    return (
      <div>
        {toolbar}
        <div className="mt-4 bg-card rounded-2xl p-5 text-[13px]">
          <p className="text-red-400">{error}</p>
          {missing && (
            <p className="text-muted mt-2">
              {t('The statistics are not set up yet. Run the file supabase/migrations/20261129100000_admin_analytics.sql in the Supabase SQL Editor.')}
            </p>
          )}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div>
        {toolbar}
        <div className="py-16 flex justify-center">
          <div className="w-6 h-6 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  const { users, activity, engagement, visitors, health, daily, feed } = data;
  const sessions = visitors.visits;
  const sources = visitors.sources.map(s => ({ key: s.key, count: s.count, label: t(SOURCE_LABEL[s.key] || s.key) }));
  const devices = visitors.devices.map(d => {
    const info = DEVICE[d.key] || DEVICE.mobile;
    const Icon = info.icon;
    return { key: d.key, count: d.count, label: t(info.label), icon: <Icon className="w-3.5 h-3.5 text-muted" /> };
  });
  const pages = visitors.top_pages.map(p => ({ key: p.path, count: p.count, label: p.path }));
  const talents = users.producers + users.influencers;

  return (
    <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
      {toolbar}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mt-4">
        <Kpi icon={Eye} label="Visitors" value={visitors.period} sub={t('{n} today', { n: nf(visitors.today) })} />
        <Kpi icon={Activity} label="Page views" value={visitors.page_views} sub={t('{n} visits', { n: nf(sessions) })} />
        <Kpi icon={UserPlus} label="New sign-ups" value={users.new_period} sub={t('{n} this week', { n: nf(users.new_7d) })} />
        <Kpi icon={UserCheck} label="Active users" value={engagement.active_users_7d} sub={t('last 7 days')} />
      </div>

      <Section title="Day by day">
        <DailyChart daily={daily || []} />
      </Section>

      <Section title="Members">
        <div className="bg-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-baseline justify-between">
            <span className="text-[13px] text-muted">{t('Total members')}</span>
            <span className="text-[22px] font-bold text-cream tabular-nums">{nf(users.total)}</span>
          </div>
          <div className="flex h-2 rounded-full overflow-hidden mt-3 bg-surface">
            <div className="bg-accent" style={{ width: `${pct(users.producers, users.total)}%` }} />
            <div className="bg-gold" style={{ width: `${pct(users.influencers, users.total)}%` }} />
            <div className="bg-sage" style={{ width: `${pct(users.clients, users.total)}%` }} />
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[12px] text-muted">
            <span><i className="inline-block w-2 h-2 rounded-full bg-accent mr-1.5" />{t('Producers')} {nf(users.producers)}</span>
            <span><i className="inline-block w-2 h-2 rounded-full bg-gold mr-1.5" />{t('Influencers')} {nf(users.influencers)}</span>
            <span><i className="inline-block w-2 h-2 rounded-full bg-sage mr-1.5" />{t('Clients')} {nf(users.clients)}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-border text-[13px]">
            <div>
              <div className="text-muted">{t('Complete profiles')}</div>
              <div className="text-cream font-semibold tabular-nums">{nf(users.complete)} <span className="text-muted font-normal">· {pct(users.complete, users.total)}%</span></div>
            </div>
            <div>
              <div className="text-muted">{t('Verified talents')}</div>
              <div className="text-cream font-semibold tabular-nums">{nf(users.verified)} <span className="text-muted font-normal">/ {nf(talents)}</span></div>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Activity in this period">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Stat icon={Briefcase} label="Jobs posted" value={activity.jobs} />
          <Stat icon={Send} label="Applications sent" value={activity.proposals} />
          <Stat icon={FileSignature} label="Offers sent" value={activity.offers} />
          <Stat icon={BadgeCheck} label="Contracts accepted" value={activity.contracts_started} />
          <Stat icon={Star} label="Contracts completed" value={activity.contracts_completed} />
          <Stat icon={MessageCircle} label="Messages exchanged" value={activity.messages} />
          <Stat icon={Users} label="New conversations" value={activity.conversations} />
          <Stat icon={Image} label="Projects added" value={activity.projects} />
          <Stat icon={Heart} label="Likes" value={activity.likes} />
          <Stat icon={Star} label="Reviews left" value={activity.reviews} />
        </div>
        <p className="text-[12px] text-muted mt-2 px-1">
          {t('Right now: {jobs} open jobs, {contracts} contracts in progress.', { jobs: nf(activity.jobs_open), contracts: nf(activity.contracts_active) })}
        </p>
      </Section>

      <Section title="Visitors">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div className="bg-card rounded-2xl p-4">
            <h3 className="text-[13px] font-semibold text-cream mb-3">{t('Where visitors come from')}</h3>
            <BarList rows={sources} total={sessions} empty="No visits yet." />
          </div>
          <div className="bg-card rounded-2xl p-4">
            <h3 className="text-[13px] font-semibold text-cream mb-3">{t('Devices')}</h3>
            <BarList rows={devices} total={sessions} empty="No visits yet." />
            <p className="text-[12px] text-muted mt-4">
              {t('{n}% of visitors were signed in.', { n: visitors.signed_in_share })}
            </p>
          </div>
          <div className="bg-card rounded-2xl p-4">
            <h3 className="text-[13px] font-semibold text-cream mb-3">{t('Most viewed pages')}</h3>
            <BarList rows={pages} empty="No visits yet." />
          </div>
          <div className="bg-card rounded-2xl p-4">
            <h3 className="text-[13px] font-semibold text-cream mb-3">{t('Most viewed profiles')}</h3>
            {visitors.top_profiles.length ? (
              <ul className="space-y-2.5">
                {visitors.top_profiles.map(p => (
                  <li key={p.id}>
                    <Link to={`/people/${p.id}`} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 group">
                      <img src={avatarFor(p.name, p.avatar_url)} alt="" loading="lazy" className="w-7 h-7 rounded-full object-cover" />
                      <span className="text-[13px] text-cream group-hover:text-terra truncate flex-1">{p.name || t('Unnamed')}</span>
                      <span className="text-[12px] text-muted tabular-nums">{t('{n} views', { n: nf(p.count) })}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px] text-muted px-1 py-3">{t('No visits yet.')}</p>
            )}
          </div>
        </div>
      </Section>

      <Section title="Engagement">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Stat icon={Eye} label="Profile views" value={engagement.profile_views} />
          <Stat icon={Share2} label="WhatsApp shares" value={engagement.whatsapp_shares} />
          <Stat icon={Image} label="Project views" value={engagement.project_views} />
          <Stat icon={Link2} label="Links copied" value={engagement.link_copies} />
          <Stat icon={Briefcase} label="Job views" value={engagement.job_views} />
        </div>
      </Section>

      <Section title="Health">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Stat icon={Flag} label="Reports to review" value={health.open_reports} tone="alert" onClick={() => onOpenTab?.('reports')} />
          <Stat icon={BadgeCheck} label="Talents to verify" value={health.unverified_talents} onClick={() => onOpenTab?.('profiles')} />
          <Stat icon={EyeOff} label="Hidden profiles" value={health.hidden_profiles} onClick={() => onOpenTab?.('profiles')} />
          <Stat icon={EyeOff} label="Hidden projects and jobs" value={health.hidden_projects + health.hidden_jobs} />
          <Stat icon={MailWarning} label="Messages unread for over a day" value={health.unread_messages_1d} tone="alert" />
        </div>
      </Section>

      <Section title="Latest activity">
        <Feed rows={feed || []} />
      </Section>

      <p className="text-[11px] text-muted mt-6 text-center">
        {t('Measured by Jokkoo itself, with no outside service. Your own visits as an admin are not counted.')}
      </p>
    </div>
  );
}
