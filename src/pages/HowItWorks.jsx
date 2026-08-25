import { Link } from 'react-router-dom';
import { UserPlus, Search, Handshake, DollarSign } from 'lucide-react';

const steps = [
  { icon: UserPlus, title: 'Create your profile', desc: 'Sign up and build your professional profile with skills, portfolio, and work history.' },
  { icon: Search, title: 'Get discovered', desc: 'Clients find you through search and filters, or browse open opportunities and apply.' },
  { icon: Handshake, title: 'Collaborate', desc: 'Use built-in contracts, milestones, and messaging to manage projects end to end.' },
  { icon: DollarSign, title: 'Get paid', desc: 'Receive payments commission-free. Keep 100% of what you earn.' },
];

export default function HowItWorks() {
  return (
    <div className="bg-surface min-h-screen">
      <div className="bg-card border-b border-border">
        <div className="max-w-[700px] mx-auto px-5 lg:px-8 py-12 text-center">
          <h1 className="text-[28px] font-bold text-cream">How it works</h1>
          <p className="mt-3 text-[14px] text-muted max-w-[440px] mx-auto">
            Getting started is simple — whether you're an independent or a company.
          </p>
        </div>
      </div>

      <div className="max-w-[600px] mx-auto px-5 lg:px-8 py-10">
        <div className="space-y-6">
          {steps.map((step, i) => (
            <div key={i} className="flex gap-4 bg-card rounded-xl p-5">
              <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                <step.icon className="w-4 h-4 text-accent" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-accent">{i + 1}</span>
                  <h3 className="text-[14px] font-semibold text-cream">{step.title}</h3>
                </div>
                <p className="mt-1 text-[13px] text-muted leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 bg-card rounded-2xl p-8 text-center">
          <h2 className="text-[18px] font-bold text-cream">Ready to start?</h2>
          <p className="text-[13px] text-muted mt-1.5">Join thousands already on the platform.</p>
          <div className="mt-5 flex gap-3 justify-center">
            <Link to="/signup" className="px-5 py-2 bg-terra text-cream text-[13px] font-semibold rounded-full hover:bg-brand-light transition-colors">
              Create account
            </Link>
            <Link to="/projects" className="px-5 py-2 bg-surface text-cream text-[13px] font-medium rounded-full hover:bg-surface-alt transition-colors">
              Browse projects
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
