import { useState } from 'react';
import { X, Send, CheckCircle } from 'lucide-react';

export default function HireModal({ freelancer, onClose }) {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    subject: '',
    message: '',
    budget: '',
    timeline: '',
  });

  function handleSubmit(e) {
    e.preventDefault();
    setSent(true);
  }

  if (!freelancer) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-card border-b border-border px-5 py-4 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-[15px] font-semibold text-cream">
            {sent ? 'Sent!' : `Hire ${freelancer.name.split(' ')[0]}`}
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-surface rounded-lg transition-colors">
            <X className="w-4 h-4 text-muted" />
          </button>
        </div>

        <div className="p-5">
          {sent ? (
            <div className="text-center py-6">
              <CheckCircle className="w-12 h-12 text-accent mx-auto mb-3" />
              <h3 className="text-[15px] font-semibold text-cream">Request sent!</h3>
              <p className="text-[13px] text-muted mt-2 max-w-[260px] mx-auto">
                {freelancer.name.split(' ')[0]} will respond within 24-48 hours.
              </p>
              <button onClick={onClose} className="mt-5 px-5 py-2 bg-terra text-cream text-[13px] font-medium rounded-full">
                Done
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-5 p-3 bg-surface rounded-xl">
                <img src={freelancer.avatar} alt={freelancer.name} className="w-9 h-9 rounded-full object-cover" />
                <div>
                  <p className="text-[13px] font-medium text-cream">{freelancer.name}</p>
                  <p className="text-[11px] text-muted">{freelancer.role}</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-[12px] font-medium text-cream mb-1">Project title</label>
                  <input
                    type="text"
                    required
                    value={form.subject}
                    onChange={e => setForm({ ...form, subject: e.target.value })}
                    className="w-full px-3.5 py-2 bg-surface border-none rounded-xl text-[13px] focus:outline-none focus:ring-2 focus:ring-accent/30"
                    placeholder="e.g. Website redesign"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[12px] font-medium text-cream mb-1">Budget</label>
                    <select
                      value={form.budget}
                      onChange={e => setForm({ ...form, budget: e.target.value })}
                      className="w-full px-3.5 py-2 bg-surface border-none rounded-xl text-[13px] focus:outline-none focus:ring-2 focus:ring-accent/30"
                    >
                      <option value="">Select</option>
                      <option value="<1k">Under $1K</option>
                      <option value="1k-5k">$1K - $5K</option>
                      <option value="5k-10k">$5K - $10K</option>
                      <option value="10k+">$10K+</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-cream mb-1">Timeline</label>
                    <select
                      value={form.timeline}
                      onChange={e => setForm({ ...form, timeline: e.target.value })}
                      className="w-full px-3.5 py-2 bg-surface border-none rounded-xl text-[13px] focus:outline-none focus:ring-2 focus:ring-accent/30"
                    >
                      <option value="">Select</option>
                      <option value="1week">&lt; 1 week</option>
                      <option value="2weeks">1-2 weeks</option>
                      <option value="1month">1 month</option>
                      <option value="ongoing">Ongoing</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-cream mb-1">Message</label>
                  <textarea
                    required
                    rows={3}
                    value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })}
                    className="w-full px-3.5 py-2 bg-surface border-none rounded-xl text-[13px] focus:outline-none focus:ring-2 focus:ring-accent/30 resize-none"
                    placeholder="Describe what you need..."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-terra text-cream text-[13px] font-semibold rounded-full hover:bg-brand-light transition-colors flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" /> Send Request
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
