import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, Wallet, Plus } from '../components/icons';
import MessageButton from '../components/MessageButton';
import { useAuth } from '../context/AuthContext';
import {
  getMyContracts, getMyProposals, getMyJobs,
  respondToOffer, completeContract, cancelContract, leaveReview,
} from '../lib/hiring';
import { avatarFor, displayAmount, errorText, timeAgo } from '../lib/format';
import { useI18n } from '../i18n/I18nContext';
import { translate } from '../i18n/translate';

const statusStyle = {
  offered: 'bg-blue-900/20 text-blue-400',
  active: 'bg-emerald-900/20 text-emerald-400',
  completed: 'bg-terra/[0.08] text-terra',
  cancelled: 'bg-surface-alt text-text-secondary',
  declined: 'bg-surface-alt text-text-secondary',
  pending: 'bg-blue-900/20 text-blue-400',
  accepted: 'bg-emerald-900/20 text-emerald-400',
  withdrawn: 'bg-surface-alt text-text-secondary',
  open: 'bg-emerald-900/20 text-emerald-400',
  in_progress: 'bg-terra/[0.08] text-terra',
  closed: 'bg-surface-alt text-text-secondary',
};

const statusLabel = {
  offered: 'Offer',
  active: 'Active',
  completed: 'Completed',
  cancelled: 'Cancelled',
  declined: 'Declined',
  pending: 'Pending',
  accepted: 'Accepted',
  withdrawn: 'Withdrawn',
  open: 'Open',
  in_progress: 'Hired',
  closed: 'Closed',
};

function Badge({ status }) {
  return (
    <span className={`shrink-0 text-[11px] font-medium px-2 py-[3px] rounded-full ${statusStyle[status] || ''}`}>
      {translate(statusLabel[status] || status.replace('_', ' '))}
    </span>
  );
}

function ReviewForm({ contractId, otherName, onDone }) {
  const { t, tn } = useI18n();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!rating) { setError(t('Pick a rating.')); return; }
    setSending(true);
    setError('');
    try {
      await leaveReview({ contractId, rating, comment });
      onDone();
    } catch (err) {
      setError(errorText(err, 'Could not save your review.'));
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 pt-4 border-t border-border space-y-3">
      <p className="text-[13px] font-medium text-cream">{t('How was working with {name}?', { name: otherName })}</p>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(n => (
          <button key={n} type="button" onClick={() => setRating(n)} aria-label={tn(n, '{n} star', '{n} stars')}>
            <Star className={`w-6 h-6 ${n <= rating ? 'text-yellow fill-yellow' : 'text-text-secondary'}`} />
          </button>
        ))}
      </div>
      <textarea
        rows={3} maxLength={2000}
        value={comment}
        onChange={e => setComment(e.target.value)}
        className="w-full px-3.5 py-2 bg-surface-alt border border-border rounded-xl text-cream text-[13px] resize-none focus:outline-none focus:ring-2 focus:ring-terra/30"
        placeholder={t('A few words for others (optional)')}
      />
      {error && <p className="text-[12px] text-red-400">{error}</p>}
      <button type="submit" disabled={sending} className="px-4 py-1.5 bg-terra text-on-accent text-[12px] font-semibold rounded-full disabled:opacity-50">
        {sending ? t('Saving...') : t('Post review')}
      </button>
    </form>
  );
}

function ContractCard({ contract, userId, onChange }) {
  const { t, tn } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const isClient = contract.client_id === userId;
  const other = isClient ? contract.freelancer : contract.client;
  const otherId = isClient ? contract.freelancer_id : contract.client_id;
  const otherName = other?.name || t('them');
  const myReview = contract.reviews?.find(r => r.reviewer_id === userId);
  const theirReview = contract.reviews?.find(r => r.reviewer_id !== userId);

  async function run(fn) {
    setBusy(true);
    setError('');
    try {
      await fn();
      await onChange();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  const btn = 'px-4 py-1.5 text-[12px] font-semibold rounded-full disabled:opacity-50';

  return (
    <div className="bg-card rounded-2xl p-5 border border-border shadow-ambient">
      <div className="flex items-start gap-3">
        <img loading="lazy" decoding="async" src={avatarFor(other?.name, other?.avatar_url)} alt="" className="w-10 h-10 rounded-full object-cover" />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[14px] font-semibold text-cream">{contract.title}</p>
              <p className="text-[12px] text-text-secondary">
                {isClient ? t('You hired') : t('Client:')}{' '}
                <Link to={`/people/${otherId}`} className="text-cream hover:text-terra">{otherName}</Link>
                {' · '}{timeAgo(contract.updated_at || contract.created_at)}
              </p>
            </div>
            <Badge status={contract.status} />
          </div>
        </div>
      </div>

      {contract.description && (
        <p className="text-[13px] text-text-secondary mt-3 whitespace-pre-line line-clamp-4">{contract.description}</p>
      )}
      <div className="flex flex-wrap gap-4 mt-3 text-[12px] text-text-secondary">
        {contract.amount && <span className="flex items-center gap-1"><Wallet className="w-3.5 h-3.5" /> {displayAmount(contract.amount)}</span>}
        {contract.timeline && <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {contract.timeline}</span>}
        {contract.job_id && <Link to={`/jobs/${contract.job_id}`} className="hover:text-cream">{t('View job post')}</Link>}
      </div>

      {contract.status === 'offered' && !isClient && (
        <p className="text-[13px] text-cream mt-4">{t('{name} wants to hire you. Agree on the details in Messages, then accept to start the mission.', { name: otherName })}</p>
      )}
      {contract.status === 'offered' && isClient && (
        <p className="text-[13px] text-text-secondary mt-4">{t('Waiting for {name} to accept.', { name: otherName })}</p>
      )}

      <div className="flex flex-wrap items-center gap-2 mt-4">
        {contract.status === 'offered' && !isClient && (
          <>
            <button disabled={busy} onClick={() => run(() => respondToOffer(contract.id, true))} className={`${btn} bg-terra text-on-accent`}>{t('Accept offer')}</button>
            <button disabled={busy} onClick={() => run(() => respondToOffer(contract.id, false))} className={`${btn} bg-surface-alt text-cream`}>{t('Decline')}</button>
          </>
        )}
        {contract.status === 'offered' && isClient && (
          <button disabled={busy} onClick={() => run(() => cancelContract(contract.id))} className={`${btn} bg-surface-alt text-cream`}>{t('Withdraw offer')}</button>
        )}
        {contract.status === 'active' && isClient && (
          <button disabled={busy} onClick={() => run(() => completeContract(contract.id))} className={`${btn} bg-terra text-on-accent`}>{t('Mark complete')}</button>
        )}
        {contract.status === 'active' && (
          <button
            disabled={busy}
            onClick={() => { if (window.confirm(t('Cancel this mission?'))) run(() => cancelContract(contract.id)); }}
            className={`${btn} bg-surface-alt text-cream`}
          >
            {t('Cancel mission')}
          </button>
        )}
        <MessageButton userId={otherId} className="!px-4 !py-1.5 !text-[12px]" />
      </div>
      {error && <p className="text-[12px] text-red-400 mt-2">{error}</p>}

      {contract.status === 'completed' && (
        <>
          {theirReview && (
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-[12px] text-text-secondary">{t('{name}\'s review of you', { name: otherName })}</p>
              <div className="flex items-center gap-0.5 mt-1">
                {[1, 2, 3, 4, 5].map(n => <Star key={n} className={`w-3.5 h-3.5 ${n <= theirReview.rating ? 'text-yellow fill-yellow' : 'text-text-secondary'}`} />)}
              </div>
              {theirReview.comment && <p className="text-[13px] text-cream mt-1">{theirReview.comment}</p>}
            </div>
          )}
          {myReview ? (
            <p className="text-[12px] text-text-secondary mt-3">{tn(myReview.rating, 'You gave {name} {n} star.', 'You gave {name} {n} stars.', { name: otherName })}</p>
          ) : (
            <ReviewForm contractId={contract.id} otherName={otherName.split(' ')[0]} onDone={onChange} />
          )}
        </>
      )}
    </div>
  );
}

const tabs = [
  { key: 'contracts', label: 'Missions' },
  { key: 'proposals', label: 'My proposals' },
  { key: 'jobs', label: 'My job posts' },
];

export default function Contracts() {
  const { user } = useAuth();
  const { t, tn } = useI18n();
  const [tab, setTab] = useState('contracts');
  const [contracts, setContracts] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const [c, p, j] = await Promise.all([
      getMyContracts().catch(() => []),
      getMyProposals(user.id).catch(() => []),
      getMyJobs(user.id).catch(() => []),
    ]);
    setContracts(c);
    setProposals(p);
    setJobs(j);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const order = { offered: 0, active: 1, completed: 2, cancelled: 3, declined: 4 };
  const sortedContracts = [...contracts].sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9));
  const needsYou = contracts.filter(c =>
    (c.status === 'offered' && c.freelancer_id === user?.id) ||
    (c.status === 'completed' && !c.reviews?.some(r => r.reviewer_id === user?.id))
  ).length;

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-brand min-h-screen">
      <div className="max-w-[760px] mx-auto px-5 lg:px-8 py-8">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-[20px] font-bold text-cream">{t('Missions')}</h1>
            <p className="text-[13px] text-text-secondary mt-0.5">
              {needsYou > 0 ? tn(needsYou, '{n} thing needs your attention', '{n} things need your attention') : t('Your missions, proposals and job posts')}
            </p>
          </div>
          <Link to="/jobs/new" className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 bg-terra text-on-accent text-[12px] font-semibold rounded-full">
            <Plus className="w-3.5 h-3.5" /> {t('Post a job')}
          </Link>
        </div>

        <div className="flex gap-1 mb-5 overflow-x-auto no-scrollbar">
          {tabs.map(tb => (
            <button
              key={tb.key}
              onClick={() => setTab(tb.key)}
              className={`shrink-0 px-4 py-2 rounded-full text-[12px] font-medium transition-all ${
                tab === tb.key ? 'bg-terra text-on-accent' : 'text-text-secondary hover:text-cream'
              }`}
            >
              {t(tb.label)}
            </button>
          ))}
        </div>

        {tab === 'contracts' && (
          sortedContracts.length > 0 ? (
            <div className="space-y-3">
              {sortedContracts.map(c => <ContractCard key={c.id} contract={c} userId={user.id} onChange={load} />)}
            </div>
          ) : (
            <div className="text-center py-12 bg-card rounded-2xl border border-border">
              <p className="text-[14px] font-medium text-cream">{t('No missions yet')}</p>
              <p className="text-[12px] text-text-secondary mt-1">
                {t('Hire someone from their profile, or')} <Link to="/jobs" className="text-terra">{t('find a job')}</Link> {t('to apply to.')}
              </p>
            </div>
          )
        )}

        {tab === 'proposals' && (
          proposals.length > 0 ? (
            <div className="space-y-2">
              {proposals.map(p => (
                <Link key={p.id} to={`/jobs/${p.job_id}`} className="flex items-center justify-between gap-3 p-4 bg-card rounded-xl border border-border hover:bg-surface-alt">
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-cream truncate">{p.job?.title || t('Job')}</p>
                    <p className="text-[11px] text-text-secondary">{t('Sent {time}', { time: timeAgo(p.created_at) })}{p.rate ? ` · ${displayAmount(p.rate)}` : ''}</p>
                  </div>
                  <Badge status={p.status} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-card rounded-2xl border border-border">
              <p className="text-[14px] font-medium text-cream">{t('No proposals sent')}</p>
              <Link to="/jobs" className="text-[12px] text-terra mt-1 inline-block">{t('Browse open jobs')}</Link>
            </div>
          )
        )}

        {tab === 'jobs' && (
          jobs.length > 0 ? (
            <div className="space-y-2">
              {jobs.map(j => (
                <Link key={j.id} to={`/jobs/${j.id}`} className="flex items-center justify-between gap-3 p-4 bg-card rounded-xl border border-border hover:bg-surface-alt">
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-cream truncate">{j.title}</p>
                    <p className="text-[11px] text-text-secondary">
                      {tn(j.proposals?.[0]?.count ?? 0, '{n} proposal', '{n} proposals')} · {t('Posted {time}', { time: timeAgo(j.created_at) })}
                    </p>
                  </div>
                  <Badge status={j.status} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-card rounded-2xl border border-border">
              <p className="text-[14px] font-medium text-cream">{t('No job posts')}</p>
              <Link to="/jobs/new" className="text-[12px] text-terra mt-1 inline-block">{t('Post a job')}</Link>
            </div>
          )
        )}
      </div>
    </div>
  );
}
