import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Clock, Wallet, Star } from '../components/icons';
import Breadcrumbs from '../components/Breadcrumbs';
import MessageButton from '../components/MessageButton';
import ShareButtons from '../components/ShareButtons';
import VerifiedBadge from '../components/VerifiedBadge';
import ReportButton from '../components/ReportButton';
import { useAuth } from '../context/AuthContext';
import {
  getJob, getProposalsForJob, submitProposal, withdrawProposal,
  declineProposal, acceptProposal, setJobStatus,
} from '../lib/hiring';
import { avatarFor, displayAmount, errorText, timeAgo } from '../lib/format';
import { useI18n } from '../i18n/I18nContext';

const PROPOSAL_STATUS = { pending: 'Pending', accepted: 'Accepted', declined: 'Declined', withdrawn: 'Withdrawn' };

const inputClass =
  'w-full px-3.5 py-2.5 bg-surface border border-border rounded-xl text-cream text-[13px] placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-terra/30';

const proposalBadge = {
  pending: 'bg-surface text-muted',
  accepted: 'bg-emerald-900/20 text-emerald-400',
  declined: 'bg-surface text-muted',
  withdrawn: 'bg-surface text-muted',
};

function ProposalForm({ jobId, onSent }) {
  const { t } = useI18n();
  const [form, setForm] = useState({ coverLetter: '', rate: '', timeline: '' });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      await submitProposal({ jobId, ...form });
      onSent();
    } catch (err) {
      setError(errorText(err, 'Could not send your proposal.'));
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-5 space-y-3.5">
      <h2 className="text-[15px] font-semibold text-cream">{t('Send a proposal')}</h2>
      <div>
        <label className="block text-[12px] font-medium text-cream mb-1">{t("Why you're a good fit")}</label>
        <textarea
          required rows={5} maxLength={5000}
          value={form.coverLetter}
          onChange={e => setForm({ ...form, coverLetter: e.target.value })}
          className={`${inputClass} resize-none`}
          placeholder={t("Your relevant experience, how you'd approach it, and any questions.")}
        />
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[12px] font-medium text-cream mb-1">{t('Your price (FCFA)')}</label>
          <input type="text" value={form.rate} onChange={e => setForm({ ...form, rate: e.target.value })} className={inputClass} placeholder={t('e.g. 180 000')} />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-cream mb-1">{t('Delivery time')}</label>
          <input type="text" value={form.timeline} onChange={e => setForm({ ...form, timeline: e.target.value })} className={inputClass} placeholder={t('e.g. 2 weeks')} />
        </div>
      </div>
      {error && <p className="text-[12px] text-red-400">{error}</p>}
      <button type="submit" disabled={sending} className="px-5 py-2 bg-terra text-on-accent text-[13px] font-semibold rounded-full disabled:opacity-50">
        {sending ? t('Sending...') : t('Send proposal')}
      </button>
    </form>
  );
}

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await getJob(id);
      setJob(data);
      setProposals(user ? await getProposalsForJob(id).catch(() => []) : []);
    } catch {
      setJob(null);
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  useEffect(() => { load(); }, [load]);

  async function act(proposalId, fn, after) {
    setBusyId(proposalId);
    setError('');
    try {
      const result = await fn();
      if (after) after(result);
      else await load();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-20 text-center">
        <p className="text-[14px] text-muted">{t('Job not found.')}</p>
        <Link to="/jobs" className="text-accent text-[13px] mt-4 inline-block">{t('Back to Jobs')}</Link>
      </div>
    );
  }

  const isOwner = user?.id === job.client_id;
  const mine = !isOwner ? proposals.find(p => p.freelancer_id === user?.id) : null;
  const canApply = user && !isOwner && job.status === 'open' && (!mine || mine.status === 'withdrawn');
  const statusLabel = t({ open: 'Open', in_progress: 'Hired', closed: 'Closed' }[job.status] || job.status);

  return (
    <div className="bg-surface min-h-screen">
      <div className="max-w-[1000px] mx-auto px-5 lg:px-8 py-8">
        <Breadcrumbs items={[{ label: t('Jobs'), to: '/jobs' }, { label: job.title }]} />

        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 min-w-0 space-y-6">
            <div className="bg-card rounded-2xl p-6">
              <div className="flex items-center gap-2">
                <span className={`text-[11px] font-medium px-2 py-[3px] rounded-full ${job.status === 'open' ? 'bg-emerald-900/20 text-emerald-400' : 'bg-surface text-muted'}`}>
                  {statusLabel}
                </span>
                {job.category && <span className="text-[11px] font-medium text-accent bg-accent/10 px-2 py-[3px] rounded-full">{t(job.category)}</span>}
              </div>
              <h1 className="text-[22px] font-bold text-cream mt-3">{job.title}</h1>
              <p className="text-[12px] text-muted mt-1">{t('Posted {time}', { time: timeAgo(job.created_at) })}</p>
              <div className="flex flex-wrap gap-4 mt-4 text-[13px] text-muted">
                {job.budget && <span className="flex items-center gap-1"><Wallet className="w-3.5 h-3.5" /> {displayAmount(job.budget)}</span>}
                {job.timeline && <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {job.timeline}</span>}
              </div>
              <p className="mt-5 text-[14px] text-muted leading-relaxed whitespace-pre-line">{job.description}</p>
              {job.skills?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-5">
                  {job.skills.map(s => (
                    <span key={s} className="text-[11px] font-medium px-2.5 py-[3px] rounded-full bg-surface text-muted">{s}</span>
                  ))}
                </div>
              )}
              <ShareButtons
                className="mt-5"
                path={`/jobs/${job.id}`}
                text={t('Job on Jokkoo: {title}', { title: job.title })}
              />
            </div>

            {error && <p className="text-[13px] text-red-400">{error}</p>}

            {/* Client view: proposals */}
            {isOwner && (
              <div>
                <h2 className="text-[16px] font-semibold text-cream mb-3">
                  {t('Proposals')} {proposals.length > 0 && <span className="text-muted font-normal">({proposals.length})</span>}
                </h2>
                {proposals.length === 0 ? (
                  <div className="bg-card rounded-2xl p-8 text-center">
                    <p className="text-[13px] text-muted">{t("No proposals yet. You'll get a notification when one arrives.")}</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {proposals.map(p => (
                      <div key={p.id} className="bg-card rounded-2xl p-5">
                        <div className="flex items-start gap-3">
                          <img loading="lazy" decoding="async" src={avatarFor(p.freelancer?.name, p.freelancer?.avatar_url)} alt="" className="w-10 h-10 rounded-full object-cover" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <Link to={`/people/${p.freelancer_id}`} className="text-[14px] font-semibold text-cream hover:text-accent">
                                {p.freelancer?.name || t('Producer')}
                              </Link>
                              <span className={`text-[11px] font-medium px-2 py-[3px] rounded-full ${proposalBadge[p.status]}`}>{t(PROPOSAL_STATUS[p.status] || p.status)}</span>
                            </div>
                            <p className="text-[12px] text-muted flex items-center gap-2">
                              {p.freelancer?.role}
                              {Number(p.freelancer?.rating) > 0 && (
                                <span className="flex items-center gap-0.5"><Star className="w-3 h-3 text-yellow fill-yellow" />{Number(p.freelancer.rating).toFixed(1)}</span>
                              )}
                            </p>
                          </div>
                        </div>
                        <p className="text-[13px] text-muted mt-3 leading-relaxed whitespace-pre-line">{p.cover_letter}</p>
                        <div className="flex flex-wrap gap-4 mt-3 text-[12px] text-muted">
                          {p.rate && <span className="flex items-center gap-1"><Wallet className="w-3.5 h-3.5" /> {displayAmount(p.rate)}</span>}
                          {p.timeline && <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {p.timeline}</span>}
                          <span>{timeAgo(p.created_at)}</span>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-4">
                          {p.status === 'pending' && job.status === 'open' && (
                            <>
                              <button
                                disabled={busyId === p.id}
                                onClick={() => act(p.id, () => acceptProposal(p.id), () => navigate('/contracts'))}
                                className="px-4 py-1.5 bg-terra text-on-accent text-[12px] font-semibold rounded-full disabled:opacity-50"
                              >
                                {t('Hire {name}', { name: p.freelancer?.name?.split(' ')[0] || '' })}
                              </button>
                              <button
                                disabled={busyId === p.id}
                                onClick={() => act(p.id, () => declineProposal(p.id))}
                                className="px-4 py-1.5 bg-surface text-cream text-[12px] font-medium rounded-full disabled:opacity-50"
                              >
                                {t('Decline')}
                              </button>
                            </>
                          )}
                          <MessageButton userId={p.freelancer_id} className="!px-4 !py-1.5 !text-[12px]" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Freelancer view */}
            {!isOwner && mine && mine.status !== 'withdrawn' && (
              <div className="bg-card rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[15px] font-semibold text-cream">{t('Your proposal')}</h2>
                  <span className={`text-[11px] font-medium px-2 py-[3px] rounded-full ${proposalBadge[mine.status]}`}>{t(PROPOSAL_STATUS[mine.status] || mine.status)}</span>
                </div>
                <p className="text-[13px] text-muted mt-3 whitespace-pre-line">{mine.cover_letter}</p>
                {mine.status === 'accepted' && (
                  <Link to="/contracts" className="mt-4 inline-block text-[13px] text-terra font-medium">{t('You were hired. Go to the mission')}</Link>
                )}
                {mine.status === 'pending' && (
                  <button
                    disabled={busyId === mine.id}
                    onClick={() => act(mine.id, () => withdrawProposal(mine.id))}
                    className="mt-4 px-4 py-1.5 bg-surface text-cream text-[12px] font-medium rounded-full disabled:opacity-50"
                  >
                    {t('Withdraw proposal')}
                  </button>
                )}
              </div>
            )}
            {canApply && <ProposalForm jobId={job.id} onSent={load} />}
            {!user && job.status === 'open' && (
              <div className="bg-card rounded-2xl p-6 text-center">
                <p className="text-[13px] text-muted">{t('Log in to send a proposal.')}</p>
                <Link to="/login" state={{ from: `/jobs/${job.id}` }} className="mt-3 inline-block px-5 py-2 bg-terra text-on-accent text-[13px] font-medium rounded-full">{t('Log in')}</Link>
              </div>
            )}
          </div>

          {/* Client card */}
          <div className="lg:w-[280px] shrink-0">
            <div className="bg-card rounded-2xl p-5">
              <p className="text-[11px] uppercase tracking-wider text-muted font-medium mb-3">{t('Posted by')}</p>
              <Link to={`/people/${job.client_id}`} className="flex items-center gap-3 group">
                <img loading="lazy" decoding="async" src={avatarFor(job.client?.name, job.client?.avatar_url)} alt="" className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <p className="text-[13px] font-semibold text-cream group-hover:text-accent transition-colors flex items-center gap-1">
                    {job.client?.name || t('Client')}
                    {job.client?.verified && <VerifiedBadge className="w-3.5 h-3.5" />}
                  </p>
                  <p className="text-[11px] text-muted">{job.client?.role}</p>
                </div>
              </Link>
              {!isOwner && <MessageButton userId={job.client_id} name={job.client?.name} className="w-full mt-4" />}
              {!isOwner && (
                <div className="mt-3 text-center">
                  <ReportButton targetType="job" targetId={job.id} />
                </div>
              )}
              {isOwner && job.status !== 'in_progress' && (
                <button
                  disabled={busyId === 'job'}
                  onClick={() => act('job', () => setJobStatus(job.id, job.status === 'open' ? 'closed' : 'open'))}
                  className="w-full mt-4 py-2 bg-surface text-cream text-[13px] font-medium rounded-full disabled:opacity-50"
                >
                  {job.status === 'open' ? t('Close to new proposals') : t('Reopen job')}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
