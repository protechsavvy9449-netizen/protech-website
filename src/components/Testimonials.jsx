import { useState } from "react";
import { TESTIMONIALS } from "../data/testimonials";

const TestimonialCard = ({ item }) => {
  const [expanded, setExpanded] = useState(false);
  const hasMore = item.quote.length > item.short.length;
  const text = expanded ? item.quote : item.short;

  return (
    <div className="pts-tm-card">
      <p className="pts-tm-quote">
        “{text}”
        {hasMore && (
          <button
            type="button"
            className="pts-tm-toggle"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? "Read less" : "Read more"}
          </button>
        )}
      </p>
      <div className="pts-tm-meta">
        <div className="pts-tm-name">{item.name}</div>
        <div className="pts-tm-company">{item.company}</div>
        <div className="pts-tm-course">{item.course}</div>
      </div>
    </div>
  );
};

const Testimonials = ({ items = TESTIMONIALS, title = "What our learners say", limit }) => {
  const list = typeof limit === "number" ? items.slice(0, limit) : items;

  return (
    <section className="pts-tm">
      <style>{`
        .pts-tm {
          padding: 88px 24px;
          background: var(--ivory);
        }
        .pts-tm-inner {
          max-width: 1180px;
          margin: 0 auto;
        }
        .pts-tm-head {
          text-align: center;
          max-width: 560px;
          margin: 0 auto 48px;
        }
        .pts-tm-tag {
          font-family: var(--font-mono);
          font-size: 11.5px;
          letter-spacing: .12em;
          text-transform: uppercase;
          color: var(--gold3);
          margin-bottom: 12px;
        }
        .pts-tm-title {
          font-family: var(--font-display);
          font-weight: var(--display-weight);
          letter-spacing: var(--display-tracking);
          font-size: clamp(28px, 4vw, 38px);
          color: var(--navy);
          margin: 0;
        }
        .pts-tm-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
          align-items: start;
        }
        .pts-tm-card {
          display: flex;
          flex-direction: column;
          background: #fff;
          border: 1px solid var(--bdr);
          border-radius: var(--rl);
          padding: 28px;
        }
        .pts-tm-quote {
          font-family: var(--font-sans);
          font-size: 15px;
          line-height: 1.65;
          color: var(--ink);
          margin: 0 0 20px;
          flex: 1;
        }
        .pts-tm-toggle {
          display: inline-block;
          margin-left: 6px;
          padding: 0;
          border: none;
          background: none;
          font-family: var(--font-sans);
          font-size: 13.5px;
          font-weight: 600;
          color: var(--blue);
          cursor: pointer;
          white-space: nowrap;
        }
        .pts-tm-toggle:hover {
          text-decoration: underline;
        }
        .pts-tm-toggle:focus-visible {
          outline: 2px solid var(--blue);
          outline-offset: 3px;
          border-radius: var(--r);
        }
        .pts-tm-meta {
          border-top: 1px solid var(--bdrH);
          padding-top: 14px;
          margin-top: auto;
        }
        .pts-tm-name {
          font-family: var(--font-sans);
          font-weight: 600;
          font-size: 14.5px;
          color: var(--navy);
        }
        .pts-tm-company {
          font-family: var(--font-sans);
          font-size: 13px;
          color: var(--muted);
          margin-top: 2px;
        }
        .pts-tm-course {
          font-family: var(--font-mono);
          font-size: 11px;
          letter-spacing: .04em;
          text-transform: uppercase;
          color: var(--gold3);
          margin-top: 8px;
        }

        @media (max-width: 1024px) {
          .pts-tm-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 640px) {
          .pts-tm { padding: 56px 18px; }
          .pts-tm-grid { grid-template-columns: 1fr; }
        }
        @media (prefers-reduced-motion: reduce) {
          .pts-tm-card, .pts-tm-toggle { transition: none; }
        }
      `}</style>

      <div className="pts-tm-inner">
        <div className="pts-tm-head">
          <div className="pts-tm-tag">Testimonials</div>
          <h2 className="pts-tm-title">{title}</h2>
        </div>
        <div className="pts-tm-grid">
          {list.map((item) => (
            <TestimonialCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
