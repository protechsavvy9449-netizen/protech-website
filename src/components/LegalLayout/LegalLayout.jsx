import { useEffect, useRef, useState } from "react";
import { ChevronRightIcon } from "../ui/icons";

/**
 * Shared shell for /terms and /privacy. Narrow measure, "Last updated"
 * line, auto-generated sticky ToC from the page's <h2>s (desktop only),
 * back-to-top control.
 *
 * `sections` is [{ id, title }] — the caller renders the actual <h2>
 * content elsewhere; this only needs id+title to build the ToC, since the
 * clause bodies vary too much (nested lists, tables) to templatize here.
 */
export const LegalLayout = ({ title, lastUpdated, sections, children }) => {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [activeId, setActiveId] = useState(sections?.[0]?.id ?? null);
  const tocRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!sections?.length) return;
    const headings = sections
      .map((s) => document.getElementById(s.id))
      .filter(Boolean);
    if (!headings.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-100px 0px -70% 0px" }
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [sections]);

  const backToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <div className="legal-body">
      <div className="legal-main">
        <h1 className="legal-title">{title}</h1>
        <p className="legal-updated">Last updated: {lastUpdated}</p>
        <div className="legal-content">{children}</div>
      </div>
      {sections?.length > 0 && (
        <nav className="legal-toc" aria-label="Table of contents" ref={tocRef}>
          <div className="legal-toc-label">On this page</div>
          <ul>
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className={activeId === s.id ? "is-active" : ""}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {showBackToTop && (
        <button className="legal-back-to-top" onClick={backToTop} aria-label="Back to top">
          <ChevronRightIcon size={16} style={{ transform: "rotate(-90deg)" }} />
        </button>
      )}
    </div>
  );
};

export default LegalLayout;
