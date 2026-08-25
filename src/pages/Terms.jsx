export default function Terms() {
  return (
    <div className="bg-surface min-h-screen">
      <div className="bg-card border-b border-border">
        <div className="max-w-[600px] mx-auto px-5 lg:px-8 py-10">
          <h1 className="text-[24px] font-bold text-cream">Terms of Service</h1>
          <p className="text-[12px] text-muted mt-1">Last updated: August 1, 2026</p>
        </div>
      </div>
      <div className="max-w-[600px] mx-auto px-5 lg:px-8 py-8">
        <div className="bg-card rounded-2xl p-6 space-y-6 text-[13px] text-muted leading-relaxed">
          <section>
            <h2 className="text-[14px] font-semibold text-cream mb-2">1. Acceptance</h2>
            <p>By using our platform, you agree to these Terms. If you don't agree, don't use the platform.</p>
          </section>
          <section>
            <h2 className="text-[14px] font-semibold text-cream mb-2">2. Accounts</h2>
            <p>Provide accurate information. You're responsible for your account security and all activity under it.</p>
          </section>
          <section>
            <h2 className="text-[14px] font-semibold text-cream mb-2">3. Platform Use</h2>
            <p>We connect independents with clients and provide tools for collaboration and payments. We're not a party to user agreements.</p>
          </section>
          <section>
            <h2 className="text-[14px] font-semibold text-cream mb-2">4. Payments</h2>
            <p>Clients fund milestones before work begins. Funds release upon approval. Freelancers receive payments commission-free.</p>
          </section>
          <section>
            <h2 className="text-[14px] font-semibold text-cream mb-2">5. Content</h2>
            <p>You retain ownership of your content. By posting, you grant us a non-exclusive license to display it for operating the service.</p>
          </section>
          <section>
            <h2 className="text-[14px] font-semibold text-cream mb-2">6. Prohibited Conduct</h2>
            <p>No illegal use, harassment, misleading info, or circumventing platform protections.</p>
          </section>
          <section>
            <h2 className="text-[14px] font-semibold text-cream mb-2">7. Termination</h2>
            <p>We may suspend accounts that violate terms. You may delete your account anytime.</p>
          </section>
          <section>
            <h2 className="text-[14px] font-semibold text-cream mb-2">8. Contact</h2>
            <p>Questions? Email legal@contra.com.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
