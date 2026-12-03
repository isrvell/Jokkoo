import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flag, X, CheckCircle } from './icons';
import { useAuth } from '../context/AuthContext';
import { reportContent, REPORT_REASONS } from '../lib/admin';
import { errorText } from '../lib/format';
import { useI18n } from '../i18n/I18nContext';

/**
 * "Report" link for a profile, project, job or service. Opens a short form;
 * the report goes to the admins' moderation queue.
 * `targetType`: 'profile' | 'project' | 'job' | 'service'.
 */
export default function ReportButton({ targetType, targetId, className = '' }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-1.5 text-[12px] text-muted hover:text-red-400 transition-colors ${className}`}
      >
        <Flag className="w-3.5 h-3.5" /> {t('Report')}
      </button>
      {open && <ReportModal targetType={targetType} targetId={targetId} onClose={() => setOpen(false)} />}
    </>
  );
}

const TITLES = {
  profile: 'Report this profile',
  project: 'Report this project',
  job: 'Report this job',
  service: 'Report this service',
};

function ReportModal({ targetType, targetId, onClose }) {
  const { user } = useAuth();
  const { t } = useI18n();
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!reason) {
      setError(t('Choose a reason'));
      return;
    }
    setSending(true);
    setError('');
    try {
      await reportContent({ targetType, targetId, reason, details });
      setSent(true);
    } catch (err) {
      setError(errorText(err, 'Could not send the report.'));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div role="dialog" aria-modal="true" className="relative bg-card rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-card border-b border-border px-5 py-4 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-[15px] font-semibold text-cream">{sent ? t('Report sent') : t(TITLES[targetType])}</h2>
          <button onClick={onClose} className="p-1 hover:bg-surface rounded-lg transition-colors" aria-label={t('Close')}>
            <X className="w-4 h-4 text-muted" />
          </button>
        </div>

        <div className="p-5">
          {sent ? (
            <div className="text-center py-6">
              <CheckCircle className="w-12 h-12 text-accent mx-auto mb-3" />
              <p className="text-[13px] text-muted max-w-[300px] mx-auto">
                {t('Thank you. The Jokkoo team will look at it. The person you reported is not told who sent it.')}
              </p>
              <button onClick={onClose} className="mt-5 px-5 py-2 bg-surface text-cream text-[13px] font-medium rounded-full">
                {t('Done')}
              </button>
            </div>
          ) : !user ? (
            <div className="text-center py-6">
              <p className="text-[13px] text-muted">{t('Log in to send a report.')}</p>
              <Link to="/login" className="mt-4 inline-block px-5 py-2 bg-terra text-on-accent text-[13px] font-medium rounded-full">
                {t('Log in')}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <fieldset className="space-y-2">
                <legend className="text-[12px] font-medium text-cream mb-2">{t('What is wrong?')}</legend>
                {REPORT_REASONS.map(r => (
                  <label
                    key={r.value}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border cursor-pointer text-[13px] transition-colors ${
                      reason === r.value ? 'border-terra/50 bg-terra/[0.06] text-cream' : 'border-border text-muted hover:text-cream'
                    }`}
                  >
                    <input
                      type="radio"
                      name="reason"
                      value={r.value}
                      checked={reason === r.value}
                      onChange={() => setReason(r.value)}
                      className="accent-terra"
                    />
                    {t(r.label)}
                  </label>
                ))}
              </fieldset>

              <div>
                <label htmlFor="report-details" className="block text-[12px] font-medium text-cream mb-1">{t('Details (optional)')}</label>
                <textarea
                  id="report-details"
                  rows={3}
                  maxLength={1000}
                  value={details}
                  onChange={e => setDetails(e.target.value)}
                  className="w-full px-3.5 py-2 bg-surface border-none rounded-xl text-[13px] text-cream focus:outline-none focus:ring-2 focus:ring-accent/30 resize-none"
                  placeholder={t('Tell us what happened...')}
                />
              </div>

              {error && <p className="text-[12px] text-red-400">{error}</p>}

              <button
                type="submit"
                disabled={sending}
                className="w-full py-2.5 bg-terra text-on-accent text-[13px] font-semibold rounded-full hover:bg-brand-light transition-colors disabled:opacity-50"
              >
                {sending ? t('Sending...') : t('Send report')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
