import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Send, Search } from '../components/icons';
import { useAuth } from '../context/AuthContext';
import { getConversations, getMessages, getUnreadCounts, sendMessage as sendMsg, markMessagesRead, subscribeToMyMessages } from '../lib/messages';
import { useI18n } from '../i18n/I18nContext';
import { translate, locale } from '../i18n/translate';
import { avatarFor } from '../lib/format';

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.max(0, Math.floor(diff / 60000));
  if (mins < 60) return translate('{n}m', { n: mins });
  const hours = Math.floor(mins / 60);
  if (hours < 24) return translate('{n}h', { n: hours });
  const days = Math.floor(hours / 24);
  return translate('{n}d', { n: days });
}

function toChatMessage(m, userId) {
  return {
    id: m.id,
    from: m.sender_id === userId ? 'me' : 'them',
    text: m.content,
    time: m.created_at,
  };
}

// Add or replace a message by id, keeping the list in time order.
function upsertMessage(list, msg) {
  const without = list.filter(m => m.id !== msg.id);
  return [...without, msg].sort((a, b) => new Date(a.time) - new Date(b.time));
}

export default function Messages() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const [conversations, setConversations] = useState([]);
  // The open conversation lives in the URL (?c=123) so profile, project and
  // notification links can open a specific chat.
  const activeId = Number(searchParams.get('c')) || null;
  const setActiveId = useCallback(
    id => setSearchParams(id ? { c: String(id) } : {}, { replace: false }),
    [setSearchParams]
  );
  const [messages, setMessages] = useState([]);
  // A "Message" button on a service page passes a first message to edit.
  const location = useLocation();
  const navigate = useNavigate();
  const [newMessage, setNewMessage] = useState(() =>
    typeof location.state?.draft === 'string' ? location.state.draft : ''
  );
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const scrollRef = useRef(null);
  const activeIdRef = useRef(null);
  const knownConversationIds = useRef(new Set());

  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);

  const loadConversations = useCallback(async () => {
    if (!user) return;
    try {
      const [data, unread] = await Promise.all([
        getConversations(user.id),
        getUnreadCounts(user.id).catch(() => ({})),
      ]);
      const formatted = (data || []).map(c => {
        const other = c.participant_1 === user.id ? c.participant_2_profile : c.participant_1_profile;
        return {
          id: c.id,
          with: { id: other?.id, name: other?.name || translate('User'), avatar: avatarFor(other?.name, other?.avatar_url), role: other?.role || '' },
          lastActive: c.last_message_at,
          unread: c.id === activeIdRef.current ? 0 : unread[c.id] || 0,
        };
      });
      knownConversationIds.current = new Set(formatted.map(c => c.id));
      setConversations(formatted);
    } catch {
      setConversations([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Live updates: one realtime channel for every message the user can see.
  useEffect(() => {
    if (!user) return;
    return subscribeToMyMessages(user.id, (row) => {
      const isActive = row.conversation_id === activeIdRef.current;
      const fromThem = row.sender_id !== user.id;

      if (isActive) {
        setMessages(prev => upsertMessage(prev, toChatMessage(row, user.id)));
        if (fromThem) markMessagesRead(row.conversation_id, user.id).catch(() => {});
      }

      if (!knownConversationIds.current.has(row.conversation_id)) {
        // Someone started a new conversation with us: reload the list.
        loadConversations();
        return;
      }

      setConversations(prev => {
        const conv = prev.find(c => c.id === row.conversation_id);
        if (!conv) return prev;
        const updated = {
          ...conv,
          lastActive: row.created_at,
          unread: !isActive && fromThem ? conv.unread + 1 : conv.unread,
        };
        return [updated, ...prev.filter(c => c.id !== row.conversation_id)];
      });
    });
  }, [user, loadConversations]);

  useEffect(() => {
    if (!activeId || !user) return;
    let cancelled = false;
    setMessages([]);
    setMessagesLoading(true);
    setConversations(prev => prev.map(c => (c.id === activeId ? { ...c, unread: 0 } : c)));
    getMessages(activeId)
      .then(data => {
        if (cancelled) return;
        // Merge rather than replace, so a message that arrived over realtime
        // while this request was in flight isn't lost.
        setMessages(prev =>
          (data || []).reduce((list, m) => upsertMessage(list, toChatMessage(m, user.id)), prev)
        );
        markMessagesRead(activeId, user.id).catch(() => {});
      })
      .catch(() => {
        if (!cancelled) setMessages([]);
      })
      .finally(() => {
        if (!cancelled) setMessagesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeId, user]);

  // Scroll the chat itself, never the page: scrollIntoView would drag the
  // whole window on phones and hide the header under the navbar.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const active = conversations.find(c => c.id === activeId);
  const filtered = conversations.filter(c =>
    c.with.name.toLowerCase().includes(search.toLowerCase())
  );

  async function handleSend(e) {
    e.preventDefault();
    if (!newMessage.trim() || !activeId || !user) return;
    const text = newMessage.trim();
    const conversationId = activeId;
    const tempId = `temp-${Date.now()}`;
    setNewMessage('');
    // Sent: don't offer the pre-filled first message again on reload.
    if (location.state?.draft) navigate(location.pathname + location.search, { replace: true, state: null });
    setMessages(prev => upsertMessage(prev, { id: tempId, from: 'me', text, time: new Date().toISOString(), pending: true }));
    try {
      const saved = await sendMsg({ conversationId, senderId: user.id, content: text });
      if (activeIdRef.current !== conversationId) return;
      // Swap the optimistic copy for the saved row. If realtime already
      // delivered it, upsertMessage replaces it instead of duplicating.
      setMessages(prev => upsertMessage(prev.filter(m => m.id !== tempId), toChatMessage(saved, user.id)));
    } catch {
      setMessages(prev => prev.map(m => (m.id === tempId ? { ...m, pending: false, failed: true } : m)));
    }
  }

  function openConversation(id) {
    setActiveId(id);
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-brand">
      <div className="max-w-[1000px] mx-auto md:px-5 lg:px-8 md:py-8">
        <div className="chat-height bg-card md:rounded-2xl border-t md:border border-border md:shadow-ambient overflow-hidden">
          <div className="flex h-full">
            {/* Sidebar */}
            <div className={`w-full md:w-[320px] border-r border-border flex flex-col ${activeId ? 'hidden md:flex' : 'flex'}`}>
              <div className="p-4 border-b border-border">
                <h1 className="text-[16px] font-bold text-cream mb-3">{t('Messages')}</h1>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-secondary" />
                  <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder={t('Search conversations...')}
                    className="w-full pl-9 pr-3 py-2 field-stamp rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                {filtered.map(conv => (
                  <button
                    key={conv.id}
                    onClick={() => openConversation(conv.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 md:p-4 hover:bg-surface-alt transition-colors text-left ${
                      activeId === conv.id ? 'bg-surface-alt' : ''
                    }`}
                  >
                    <div className="relative shrink-0">
                      {conv.with.avatar ? (
                        <img loading="lazy" decoding="async" src={conv.with.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-terra/[0.08] flex items-center justify-center">
                          <span className="text-[14px] font-bold text-terra">{conv.with.name?.[0]?.toUpperCase()}</span>
                        </div>
                      )}
                      {conv.unread > 0 && (
                        <div className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 bg-accent rounded-full flex items-center justify-center">
                          <span className="text-[9px] text-white font-bold">{conv.unread}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-[13px] font-semibold text-cream truncate">{conv.with.name}</p>
                        <span className="shrink-0 ml-2 text-[11px] text-text-secondary">{timeAgo(conv.lastActive)}</span>
                      </div>
                      <p className="text-[12px] text-text-secondary truncate mt-0.5">{conv.with.role}</p>
                    </div>
                  </button>
                ))}
                {filtered.length === 0 && (
                  <div className="p-6 text-center">
                    <p className="text-[13px] text-text-secondary">{t('No conversations yet')}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Chat Area */}
            <div className={`flex-1 flex flex-col ${activeId ? 'flex' : 'hidden md:flex'}`}>
              {active ? (
                <>
                  <div className="flex items-center gap-3 px-4 py-3 md:p-4 border-b border-border">
                    <button onClick={() => setActiveId(null)} aria-label={t('Back')} className="md:hidden -ml-2 w-10 h-10 shrink-0 flex items-center justify-center">
                      <ArrowLeft className="w-5 h-5 text-cream" />
                    </button>
                    {active.with.avatar ? (
                      <img loading="lazy" decoding="async" src={active.with.avatar} alt="" className="w-9 h-9 shrink-0 rounded-full object-cover" />
                    ) : (
                      <div className="w-9 h-9 shrink-0 rounded-full bg-terra/[0.08] flex items-center justify-center">
                        <span className="text-[12px] font-bold text-terra">{active.with.name?.[0]?.toUpperCase()}</span>
                      </div>
                    )}
                    <div className="min-w-0">
                      <Link to={`/people/${active.with.id}`} className="block truncate text-[14px] font-semibold text-cream hover:text-terra">{active.with.name}</Link>
                      <p className="text-[11px] text-text-secondary truncate">{active.with.role}</p>
                    </div>
                  </div>

                  <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain p-3 md:p-4 space-y-2.5 md:space-y-3">
                    {messagesLoading ? (
                      <div className="flex items-center justify-center h-full">
                        <div className="w-6 h-6 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
                      </div>
                    ) : (
                      <>
                        {messages.length === 0 && (
                          <div className="flex items-center justify-center h-full px-4">
                            <p className="text-[13px] text-text-secondary text-center">{t('No messages yet. Say hello to {name} and agree on the details together.', { name: active.with.name.split(' ')[0] })}</p>
                          </div>
                        )}
                        {messages.map(msg => (
                          <div key={msg.id} className={`flex ${msg.from === 'me' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] md:max-w-[70%] px-3.5 md:px-4 py-2 md:py-2.5 rounded-2xl ${
                              msg.from === 'me'
                                ? 'bg-terra text-on-accent rounded-br-md'
                                : 'bg-surface-alt text-cream rounded-bl-md'
                            }`}>
                              <p className="text-[14px] md:text-[13px] whitespace-pre-line break-words [overflow-wrap:anywhere]">{msg.text}</p>
                              <p className={`text-[10px] mt-1 ${msg.from === 'me' ? 'text-cream/60' : 'text-text-secondary'}`}>
                                {msg.failed
                                  ? t('Not sent')
                                  : msg.pending
                                    ? t('Sending...')
                                    : new Date(msg.time).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                        ))}
                      </>
                    )}
                  </div>

                  <form onSubmit={handleSend} className="p-3 md:p-4 border-t border-border pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] md:pb-4">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={e => setNewMessage(e.target.value)}
                        placeholder={t('Type a message...')}
                        enterKeyHint="send"
                        autoComplete="off"
                        className="flex-1 min-w-0 px-4 py-2.5 field-stamp rounded-full text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30"
                      />
                      <button
                        type="submit"
                        disabled={!newMessage.trim()}
                        aria-label={t('Send')}
                        className="w-11 h-11 shrink-0 bg-terra rounded-full flex items-center justify-center hover:shadow-terra transition-all disabled:opacity-40"
                      >
                        <Send className="w-4 h-4 text-on-accent" />
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-surface-alt border border-border rounded-full flex items-center justify-center mx-auto mb-3">
                      <Send className="w-6 h-6 text-text-secondary" />
                    </div>
                    <p className="text-[14px] font-medium text-cream">{t('Your Messages')}</p>
                    <p className="text-[12px] text-text-secondary mt-1">{t('Select a conversation to start chatting')}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
