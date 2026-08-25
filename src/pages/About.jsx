import { Link } from 'react-router-dom';
import { Globe, Users, Zap, Heart } from 'lucide-react';

const stats = [
  { label: 'Freelancers', value: '50K+' },
  { label: 'Projects', value: '120K+' },
  { label: 'Countries', value: '90+' },
  { label: 'Paid out', value: '$45M+' },
];

const values = [
  { icon: Globe, title: 'Global first', desc: 'Built for talent everywhere.' },
  { icon: Users, title: 'Community driven', desc: 'Powered by the people who use it.' },
  { icon: Zap, title: 'No middlemen', desc: 'Direct relationships, always.' },
  { icon: Heart, title: 'Fair by design', desc: 'Commission-free because it should be.' },
];

export default function About() {
  return (
    <div className="bg-surface min-h-screen">
      {/* Hero */}
      <div className="bg-brand">
        <div className="max-w-[700px] mx-auto px-5 lg:px-8 py-14 text-center">
          <h1 className="text-[28px] font-bold text-cream">Building the future of independent work</h1>
          <p className="mt-3 text-[14px] text-gray-400 max-w-[480px] mx-auto">
            We believe the best work happens when talented people are free to work on their own terms.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-[800px] mx-auto px-5 lg:px-8 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {stats.map(s => (
            <div key={s.label} className="bg-card rounded-xl p-4 text-center">
              <div className="text-[22px] font-bold text-cream">{s.value}</div>
              <div className="text-[12px] text-muted mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Values */}
      <div className="max-w-[800px] mx-auto px-5 lg:px-8 pb-10">
        <h2 className="text-[18px] font-bold text-cream mb-5 text-center">Our values</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {values.map(v => (
            <div key={v.title} className="bg-card rounded-xl p-5 flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                <v.icon className="w-4 h-4 text-accent" />
              </div>
              <div>
                <h3 className="text-[14px] font-semibold text-cream">{v.title}</h3>
                <p className="text-[12px] text-muted mt-0.5">{v.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-[800px] mx-auto px-5 lg:px-8 pb-12">
        <div className="bg-card rounded-2xl p-8 text-center">
          <h2 className="text-[18px] font-bold text-cream">Join us</h2>
          <p className="text-[13px] text-muted mt-1">Be part of the community redefining work.</p>
          <div className="mt-5 flex gap-3 justify-center">
            <Link to="/signup" className="px-5 py-2 bg-terra text-cream text-[13px] font-semibold rounded-full hover:bg-brand-light transition-colors">Get started</Link>
            <Link to="/careers" className="px-5 py-2 bg-surface text-cream text-[13px] font-medium rounded-full hover:bg-surface-alt transition-colors">We're hiring</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
