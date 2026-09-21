interface NewsletterCtaProps {
  onRequestProposal: () => void;
}

/**
 * Bottom-of-page strip on /blog. Reuses the navy footer palette (same
 * --navy background as SiteFooter's .gfoot) rather than introducing a new
 * color, with a secondary "Request a Proposal" action alongside the
 * newsletter signup.
 */
export default function NewsletterCta({ onRequestProposal }: NewsletterCtaProps) {
  return (
    <section className="blog-cta">
      <div className="blog-cta-inner">
        <div className="blog-cta-copy">
          <h3>Get insights before everyone else</h3>
          <p>Training perspectives, straight to your inbox. No spam, unsubscribe anytime.</p>
        </div>
        <form
          className="blog-cta-form"
          onSubmit={(e) => e.preventDefault()}
        >
          <input type="email" required placeholder="you@company.com" aria-label="Email address" />
          <button type="submit" className="btn-primary">Subscribe</button>
        </form>
        <button type="button" className="blog-cta-secondary" onClick={onRequestProposal}>
          Request a Proposal
        </button>
      </div>
    </section>
  );
}
