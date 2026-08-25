export default function Privacy() {
  return (
    <div className="bg-surface min-h-screen">
      <div className="bg-card border-b border-border">
        <div className="max-w-[600px] mx-auto px-5 lg:px-8 py-10">
          <h1 className="text-[24px] font-bold text-cream">Privacy Policy</h1>
          <p className="text-[12px] text-muted mt-1">Last updated: August 1, 2026</p>
        </div>
      </div>
      <div className="max-w-[600px] mx-auto px-5 lg:px-8 py-8">
        <div className="bg-card rounded-2xl p-6 space-y-6 text-[13px] text-muted leading-relaxed">
          <section>
            <h2 className="text-[14px] font-semibold text-cream mb-2">1. Information We Collect</h2>
            <p>We collect information you provide directly — name, email, payment info, portfolio content, and communication preferences.</p>
          </section>
          <section>
            <h2 className="text-[14px] font-semibold text-cream mb-2">2. How We Use It</h2>
            <p>To provide and improve our services, process transactions, send notifications, and connect freelancers with clients. We do not sell your data.</p>
          </section>
          <section>
            <h2 className="text-[14px] font-semibold text-cream mb-2">3. Sharing</h2>
            <p>Profile information is publicly visible. Payment details are shared only with payment processors. We may share anonymized data for analytics.</p>
          </section>
          <section>
            <h2 className="text-[14px] font-semibold text-cream mb-2">4. Security</h2>
            <p>We use encryption, regular audits, and access controls. No method of transmission is 100% secure.</p>
          </section>
          <section>
            <h2 className="text-[14px] font-semibold text-cream mb-2">5. Your Rights</h2>
            <p>Access, update, or delete your data through account settings. Request a full export or account deletion via support.</p>
          </section>
          <section>
            <h2 className="text-[14px] font-semibold text-cream mb-2">6. Contact</h2>
            <p>Questions? Email privacy@contra.com.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
