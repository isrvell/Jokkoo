import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Send, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getConversations, getMessages, sendMessage as sendMsg, markMessagesRead, subscribeToMessages } from '../lib/messages';
import { conversations as mockConversations } from '../data/conversations';

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

export default function Messages() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const subscriptionRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    getConversations(user.id)
      .then(data => {
        if (data?.length) {
          const formatted = data.map(c => {
            const other = c.participant_1 === user.id ? c.participant_2_profile : c.participant_1_profile;
            return {
              id: c.id,
              with: { name: other?.name || 'User', avatar: other?.avatar_url || '', role: other?.role || '' },
              lastActive: c.last_message_at,
              unread: 0,
            };
          });
          setConversations(formatted);
        } else {
          setConversations(mockConversations.map(c => ({ ...c, messages: undefined })));
        }
      })
      .catch(() => {
        setConversations(mockConversations.map(c => ({ ...c, messages: undefined })));
      })
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (!activeId || !user) return;
    setMessagesLoading(true);
    getMessages(activeId)
      .then(data => {
        if (data?.length) {
          setMessages(data.map(m => ({
            id: m.id,
            from: m.sender_id === user.id ? 'me' : 'them',
            text: m.content,
            time: m.created_at,
          })));
        } else {
          const mockConv = mockConversations.find(c => c.id === activeId);
          setMessages(mockConv?.messages || []);
        }
        markMessagesRead(activeId, user.id).catch(() => {});
      })
      .catch(() => {
        const mockConv = mockConversations.find(c => c.id === activeId);
        setMessages(mockConv?.messages || []);
      })
      .finally(() => setMessagesLoading(false));

    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe();
    }
    subscriptionRef.current = subscribeToMessages(activeId, (newMsg) => {
      setMessages(prev => [...prev, {
        id: newMsg.id,
        from: newMsg.sender_id === user.id ? 'me' : 'them',
        text: newMsg.content,
        time: newMsg.created_at,
      }]);
    });

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
        subscriptionRef.current = null;
      }
    };
  }, [activeId, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const active = conversations.find(c => c.id === activeId);
  const filtered = conversations.filter(c =>
    c.with.name.toLowerCase().includes(search.toLowerCase())
  );

  async function handleSend(e) {
    e.preventDefault();
    if (!newMessage.trim() || !activeId || !user) return;
    const text = newMessage.trim();
    setNewMessage('');
    setMessages(prev => [...prev, { id: Date.now(), from: 'me', text, time: new Date().toISOString() }]);
    try {
      await sendMsg({ conversationId: activeId, senderId: user.id, content: text });
    } catch {
      // Message already shown optimistically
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
    <div className="bg-brand min-h-screen">
      <div className="max-w-[1000px] mx-auto px-5 lg:px-8 py-8">
        <div className="bg-card rounded-2xl border border-border shadow-ambient overflow-hidden" style={{ height: 'calc(100vh - 160px)' }}>
          <div className="flex h-full">
            {/* Sidebar */}
            <div className={`w-full md:w-[320px] border-r border-border flex flex-col ${activeId ? 'hidden md:flex' : 'flex'}`}>
              <div className="p-4 border-b border-border">
                <h1 className="text-[16px] font-bold text-cream mb-3">Messages</h1>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-secondary" />
                  <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search conversations..."
                    className="w-full pl-9 pr-3 py-2 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                {filtered.map(conv => (
                  <button
                    key={conv.id}
                    onClick={() => openConversation(conv.id)}
                    className={`w-full flex items-center gap-3 p-4 hover:bg-surface-alt transition-colors text-left ${
                      activeId === conv.id ? 'bg-surface-alt' : ''
                    }`}
                  >
                    <div className="relative">
                      {conv.with.avatar ? (
                        <img src={conv.with.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-terra/[0.08] flex items-center justify-center">
                          <span className="text-[14px] font-bold text-terra">{conv.with.name?.[0]?.toUpperCase()}</span>
                        </div>
                      )}
                      {conv.unread > 0 && (
                        <div className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-terra rounded-full flex items-center justify-center">
                          <span className="text-[9px] text-white font-bold">{conv.unread}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-[13px] font-semibold text-cream truncate">{conv.with.name}</p>
                        <span className="text-[11px] text-text-secondary">{timeAgo(conv.lastActive)}</span>
                      </div>
                      <p className="text-[12px] text-text-secondary truncate mt-0.5">{conv.with.role}</p>
                    </div>
                  </button>
                ))}
                {filtered.length === 0 && (
                  <div className="p-6 text-center">
                    <p className="text-[13px] text-text-secondary">No conversations yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Chat Area */}
            <div className={`flex-1 flex flex-col ${activeId ? 'flex' : 'hidden md:flex'}`}>
              {active ? (
                <>
                  <div className="flex items-center gap-3 p-4 border-b border-border">
                    <button onClick={() => setActiveId(null)} className="md:hidden p-1">
                      <ArrowLeft className="w-4 h-4 text-cream" />
                    </button>
                    {active.with.avatar ? (
                      <img src={active.with.avatar} alt="" className="w-9 h-9 rounded-full object-cover" />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-terra/[0.08] flex items-center justify-center">
                        <span className="text-[12px] font-bold text-terra">{active.with.name?.[0]?.toUpperCase()}</span>
                      </div>
                    )}
                    <div>
                      <p className="text-[14px] font-semibold text-cream">{active.with.name}</p>
                      <p className="text-[11px] text-text-secondary">{active.with.role}</p>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {messagesLoading ? (
                      <div className="flex items-center justify-center h-full">
                        <div className="w-6 h-6 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
                      </div>
                    ) : (
                      <>
                        {messages.map(msg => (
                          <div key={msg.id} className={`flex ${msg.from === 'me' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl ${
                              msg.from === 'me'
                                ? 'bg-terra text-cream rounded-br-md'
                                : 'bg-surface-alt text-cream rounded-bl-md'
                            }`}>
                              <p className="text-[13px]">{msg.text}</p>
                              <p className={`text-[10px] mt-1 ${msg.from === 'me' ? 'text-cream/60' : 'text-text-secondary'}`}>
                                {new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                        ))}
                        <div ref={messagesEndRef} />
                      </>
                    )}
                  </div>

                  <form onSubmit={handleSend} className="p-4 border-t border-border">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={e => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-2.5 bg-surface-alt border border-border rounded-full text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30"
                      />
                      <button
                        type="submit"
                        disabled={!newMessage.trim()}
                        className="w-10 h-10 bg-terra rounded-full flex items-center justify-center hover:shadow-terra transition-all disabled:opacity-40"
                      >
                        <Send className="w-4 h-4 text-cream" />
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
                    <p className="text-[14px] font-medium text-cream">Your Messages</p>
                    <p className="text-[12px] text-text-secondary mt-1">Select a conversation to start chatting</p>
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
