import { useState, useEffect } from 'react';
import { DollarSign, ArrowUpRight, ArrowDownLeft, CreditCard, TrendingUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getTransactions } from '../lib/payments';

const mockTransactions = [
  { id: 1, type: 'received', description: 'Mobile Banking App — Milestone 2', amount: 1200, counterpart: 'David Park', created_at: '2025-08-08' },
  { id: 2, type: 'received', description: 'AI Writing Assistant — Final delivery', amount: 3500, counterpart: 'Alex Rivera', created_at: '2025-08-05' },
  { id: 3, type: 'sent', description: 'Brand Identity — Deposit', amount: 500, counterpart: 'Sarah Chen', created_at: '2025-08-03' },
  { id: 4, type: 'received', description: 'E-commerce Platform — Sprint 1', amount: 2000, counterpart: 'Kofi Mensah', created_at: '2025-07-30' },
  { id: 5, type: 'received', description: 'Fintech Dashboard — Final', amount: 4200, counterpart: 'Amina Diallo', created_at: '2025-07-25' },
  { id: 6, type: 'sent', description: 'Motion Design — Micro-interactions', amount: 800, counterpart: 'Marcus Johnson', created_at: '2025-07-20' },
  { id: 7, type: 'received', description: 'SaaS Onboarding Flow — Handoff', amount: 1800, counterpart: 'Fatou Sow', created_at: '2025-07-15' },
];

export default function Payments() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getTransactions(user.id)
      .then(data => {
        if (data?.length) {
          setTransactions(data);
        } else {
          setTransactions(mockTransactions);
        }
      })
      .catch(() => setTransactions(mockTransactions))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
      </div>
    );
  }

  const filtered = filter === 'all' ? transactions : transactions.filter(t => t.type === filter);
  const totalReceived = transactions.filter(t => t.type === 'received').reduce((sum, t) => sum + Number(t.amount), 0);
  const totalSent = transactions.filter(t => t.type === 'sent').reduce((sum, t) => sum + Number(t.amount), 0);
  const balance = totalReceived - totalSent;

  return (
    <div className="bg-brand min-h-screen">
      <div className="max-w-[900px] mx-auto px-5 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-[20px] font-bold text-cream">Payments</h1>
            <p className="text-[13px] text-text-secondary mt-0.5">Track earnings and transactions</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-terra text-cream text-[13px] font-semibold rounded-full shadow-terra hover:shadow-terra-lg transition-all duration-500 active:scale-[0.98]">
            <CreditCard className="w-4 h-4" />
            Withdraw
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-8">
          <div className="bg-card rounded-2xl p-5 border border-border shadow-ambient">
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 bg-emerald-900/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <span className="text-[11px] font-medium text-emerald-400 bg-emerald-900/20 px-2 py-0.5 rounded-full">Available</span>
            </div>
            <p className="text-[24px] font-bold text-cream">${balance.toLocaleString()}</p>
            <p className="text-[12px] text-text-secondary mt-0.5">Current balance</p>
          </div>
          <div className="bg-card rounded-2xl p-5 border border-border shadow-ambient">
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 bg-terra/[0.08] border border-terra/10 rounded-lg flex items-center justify-center">
                <ArrowDownLeft className="w-4 h-4 text-terra" />
              </div>
            </div>
            <p className="text-[24px] font-bold text-cream">${totalReceived.toLocaleString()}</p>
            <p className="text-[12px] text-text-secondary mt-0.5">Total earned</p>
          </div>
          <div className="bg-card rounded-2xl p-5 border border-border shadow-ambient">
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 bg-orange-900/20 rounded-lg flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4 text-orange-400" />
              </div>
            </div>
            <p className="text-[24px] font-bold text-cream">${totalSent.toLocaleString()}</p>
            <p className="text-[12px] text-text-secondary mt-0.5">Total spent</p>
          </div>
        </div>

        {/* Transactions */}
        <div className="bg-card rounded-2xl border border-border shadow-ambient">
          <div className="flex items-center justify-between p-5 border-b border-border">
            <h2 className="text-[15px] font-semibold text-cream">Transaction History</h2>
            <div className="flex gap-1">
              {['all', 'received', 'sent'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-medium transition-all ${
                    filter === tab ? 'bg-terra text-cream' : 'text-text-secondary hover:text-cream'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div className="divide-y divide-border">
            {filtered.map(tx => (
              <div key={tx.id} className="flex items-center gap-4 p-5 hover:bg-surface-alt transition-colors">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  tx.type === 'received' ? 'bg-emerald-900/20' : 'bg-orange-900/20'
                }`}>
                  {tx.type === 'received'
                    ? <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
                    : <ArrowUpRight className="w-4 h-4 text-orange-400" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-cream truncate">{tx.description}</p>
                  <p className="text-[12px] text-text-secondary mt-0.5">
                    {tx.type === 'received' ? 'From' : 'To'} {tx.counterpart}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`text-[14px] font-semibold ${tx.type === 'received' ? 'text-emerald-400' : 'text-cream'}`}>
                    {tx.type === 'received' ? '+' : '-'}${Number(tx.amount).toLocaleString()}
                  </p>
                  <p className="text-[11px] text-text-secondary mt-0.5">
                    {new Date(tx.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="p-8 text-center">
                <p className="text-[13px] text-text-secondary">No transactions found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
