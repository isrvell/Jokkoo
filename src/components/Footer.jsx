import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="max-w-[1200px] mx-auto px-5 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-terra rounded-xl flex items-center justify-center">
                <span className="text-white text-[13px] font-extrabold">J</span>
              </div>
              <span className="text-[16px] font-bold text-cream tracking-tight">Jokkoo</span>
            </Link>
            <p className="mt-5 text-[13px] text-text-secondary leading-relaxed max-w-[200px]">
              The commission-free platform for independents and companies.
            </p>
            <a href="mailto:hello@jokkoo.com" className="inline-block mt-4 text-[13px] text-terra hover:text-terra-light transition-colors duration-300">
              hello@jokkoo.com
            </a>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-secondary mb-5">Platform</h4>
            <ul className="space-y-3">
              <li><Link to="/projects" className="text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">Projects</Link></li>
              <li><Link to="/people" className="text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">Find Talent</Link></li>
              <li><Link to="/how-it-works" className="text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">How It Works</Link></li>
              <li><Link to="/pricing" className="text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">Pricing</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-secondary mb-5">Resources</h4>
            <ul className="space-y-3">
              <li><Link to="/blog" className="text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">Blog</Link></li>
              <li><Link to="/help" className="text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">Help Center</Link></li>
              <li><Link to="/community" className="text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">Community</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-secondary mb-5">Company</h4>
            <ul className="space-y-3">
              <li><Link to="/about" className="text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">About</Link></li>
              <li><Link to="/careers" className="text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">Careers</Link></li>
              <li><Link to="/privacy" className="text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">Privacy</Link></li>
              <li><Link to="/terms" className="text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">Terms</Link></li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-secondary mb-5">Connect</h4>
            <ul className="space-y-3">
              <li><a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">Twitter</a></li>
              <li><a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">LinkedIn</a></li>
              <li><a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">Instagram</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-[12px] text-text-secondary">&copy; 2026 Jokkoo. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/privacy" className="text-[12px] text-text-secondary hover:text-cream transition-colors duration-300">Privacy</Link>
            <Link to="/terms" className="text-[12px] text-text-secondary hover:text-cream transition-colors duration-300">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
