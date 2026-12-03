import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare } from './icons';
import { useAuth } from '../context/AuthContext';
import { startConversation } from '../lib/messages';
import { errorText } from '../lib/format';
import { useI18n } from '../i18n/I18nContext';

/**
 * Opens (or creates) the conversation with `userId` and goes to it.
 * Signed-out visitors are sent to log in first. `draft` pre-fills the first
 * message (e.g. which service the visitor is asking about); they can edit it.
 */
export default function MessageButton({ userId, name, draft = '', className = '', primary = false }) {
  const { user } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (user && user.id === userId) return null;

  async function handleClick() {
    if (!user) {
      navigate('/login', { state: { from: window.location.pathname } });
      return;
    }
    setBusy(true);
    setError('');
    try {
      const id = await startConversation(userId);
      navigate(`/messages?c=${id}`, draft ? { state: { draft } } : undefined);
    } catch (err) {
      setError(errorText(err, 'Could not open the conversation.'));
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-stretch">
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        className={`inline-flex items-center justify-center gap-2 px-5 transition-colors disabled:opacity-50 ${
          primary
            ? 'min-h-[46px] bg-terra hover:bg-terra-dark text-on-accent text-[14px] font-bold rounded-full'
            : 'min-h-[40px] py-2 bg-surface-alt border border-border text-cream text-[13px] font-semibold rounded-xl hover:border-terra/40'
        } ${className}`}
      >
        <MessageSquare className="w-3.5 h-3.5" />
        {busy ? t('Opening...') : name ? t('Message {name}', { name: name.split(' ')[0] }) : t('Message')}
      </button>
      {error && <p className="text-[11px] text-red-400 mt-1">{error}</p>}
    </div>
  );
}
