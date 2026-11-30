import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Send, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { sendOffer } from '../lib/hiring';
import { errorText, formatPrice } from '../lib/format';
import { useI18n } from '../i18n/I18nContext';

const inputClass =
  'w-full px-3.5 py-2 bg-surface border-none rounded-xl text-[13px] text-cream focus:outline-none focus:ring-2 focus:ring-accent/30';

/**
 * Hire someone directly: sends them a contract offer (and a message) that
 * they accept or decline under Contracts.
 */
export default function HireModal({ freelancer, onClose }) {
  const { user } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: '', description: '', amount: '', timeline: '' });

  if (!freelancer) return null;
  const firstName = freelancer.name.split(' ')[0];
  const freelancerPrice = formatPrice(freelancer);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setSending(true);
    setError('');
    try {
      await sendOffer({ freelancerId: freelancer.id, ...form });
      setSent(true);
    } catch (err) {
      setError(errorText(err, 'Could not send the offer.'));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-card border-b border-border px-5 py-4 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-[15px] font-semibold text-cream">
            {sent ? t('Offer sent') : t('Hire {name}', { name: firstName })}
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-surface rounded-lg transition-colors" aria-label={t('Close')}>
            <X className="w-4 h-4 text-muted" />
          </button>
        </div>

        <div className="p-5">
          {sent ? (
            <div className="text-center py-6">
              <CheckCircle className="w-12 h-12 text-accent mx-auto mb-3" />
              <h3 className="text-[15px] font-semibold text-cream">{t('Offer sent to {name}', { name: firstName })}</h3>
              <p className="text-[13px] text-muted mt-2 max-w-[280px] mx-auto">
                {t('{name} can accept or decline it. We also put it in your messages so you can agree on the details.', { name: firstName })}
              </p>
              <div className="mt-5 flex justify-center gap-2">
                <Link to="/contracts" className="px-5 py-2 bg-terra text-on-accent text-[13px] font-medium rounded-full">
                  {t('View missions')}
                </Link>
                <button onClick={onClose} className="px-5 py-2 bg-surface text-cream text-[13px] font-medium rounded-full">
                  {t('Done')}
                </button>
              </div>
            </div>
          ) : !user ? (
            <div className="text-center py-6">
              <p className="text-[13px] text-muted">{t('Log in to send {name} an offer.', { name: firstName })}</p>
              <Link to="/login" className="mt-4 inline-block px-5 py-2 bg-terra text-on-accent text-[13px] font-medium rounded-full">
                {t('Log in')}
              </Link>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-5 p-3 bg-surface rounded-xl">
                <img loading="lazy" decoding="async" src={freelancer.avatar} alt={freelancer.name} className="w-9 h-9 rounded-full object-cover" />
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-cream">{freelancer.name}</p>
                  <p className="text-[11px] text-muted">{freelancer.role}</p>
                  {freelancerPrice && <p className="text-[11px] font-semibold text-terra mt-0.5">{freelancerPrice}</p>}
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-[12px] font-medium text-cream mb-1">{t('What do you need?')}</label>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                    className={inputClass}
                    placeholder={t('e.g. Promo video for my shop')}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[12px] font-medium text-cream mb-1">{t('Budget (FCFA)')}</label>
                    <input
                      type="text"
                      value={form.amount}
                      onChange={e => setForm({ ...form, amount: e.target.value })}
                      className={inputClass}
                      placeholder={freelancerPrice || t('e.g. 150 000')}
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-cream mb-1">{t('Timeline')}</label>
                    <input
                      type="text"
                      value={form.timeline}
                      onChange={e => setForm({ ...form, timeline: e.target.value })}
                      className={inputClass}
                      placeholder={t('e.g. 2 weeks')}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-cream mb-1">{t('Details')}</label>
                  <textarea
                    required
                    rows={4}
                    maxLength={5000}
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    className={`${inputClass} resize-none`}
                    placeholder={t('Describe the work and what you expect at the end...')}
                  />
                </div>

                <p className="text-[11px] text-muted">
                  {t('Prices are an indication. You agree on the final price and how to pay directly with each other in Messages.')}
                </p>

                {error && <p className="text-[12px] text-red-400">{error}</p>}

                <button
                  type="submit"
                  disabled={sending}
                  className="w-full py-2.5 bg-terra text-on-accent text-[13px] font-semibold rounded-full hover:bg-brand-light transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" /> {sending ? t('Sending...') : t('Send offer')}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
