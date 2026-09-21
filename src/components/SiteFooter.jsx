import {
  PinIcon,
  PhoneIcon,
  MailIcon,
  InstagramIcon,
  LinkedInIcon,
} from "./ui/icons";

/** Social profiles. Shared across every footer instance (training and
 *  gifting alike) — there's no per-brand config for these, so a change
 *  here shows up everywhere SiteFooter is rendered. Note: the Instagram
 *  account is gifting-specific, but it's shown on training/home footers
 *  too since the icons aren't split by business line. */
const SOCIAL_LINKS = [
  { Icon: InstagramIcon, href: "https://www.instagram.com/protechsavvygifting/", label: "ProTechSavvy on Instagram" },
  { Icon: LinkedInIcon, href: "https://www.linkedin.com/company/protech-savvy", label: "ProTechSavvy on LinkedIn" },
];

/**
 * Shared footer for both business lines. Gifting was the reference design
 * (gfoot-* classes); training now reuses the same markup/CSS instead of a
 * near-identical copy, driven entirely by `config`.
 *
 * config shape:
 *   logoAlt, wordmark: string
 *   description: string
 *   office: string
 *   phones: [{ label?: string, display: string, href: string }]
 *   email: string
 *   quickLinks: [{ label: string, go?: string, href?: string }]
 *   legalLinks: [{ label: string, go?: string, href?: string }]
 */
export const SiteFooter = ({ navigate, config }) => {
  const {
    wordmark, description, office, phones, email,
    quickLinks, legalLinks,
  } = config;

  const go = (target) => (e) => {
    e.preventDefault();
    navigate(target);
  };

  return (
    <footer className="gfoot">
      <div className="gfoot-inner">
        <div className="gfoot-grid">
          <div className="gfoot-brand">
            <button className="gfoot-logo" onClick={() => navigate("home")}>
              <img src={`${import.meta.env.BASE_URL}logo.png`} alt={wordmark} className="nav-logo-img" />
              {wordmark}
            </button>
            <p className="gfoot-desc">{description}</p>
            <div className="gfoot-contact-h">Our Contact</div>
            <div className="gfoot-cline"><PinIcon size={14} />{office}</div>
            {phones.map((p) => (
              <div className="gfoot-cline" key={p.href}>
                <PhoneIcon size={14} />
                <a href={p.href} style={{ color: "inherit", textDecoration: "none" }}>
                  {p.label ? `${p.label}: ` : ""}{p.display}
                </a>
              </div>
            ))}
            <div className="gfoot-cline"><MailIcon size={14} /><a href={`mailto:${email}`} style={{ color: "inherit", textDecoration: "none" }}>{email}</a></div>
          </div>

          <div className="gfoot-col">
            <h4>Quick Links</h4>
            <ul>
              {quickLinks.map(({ label, go: target, href }) => (
                <li key={label}>
                  {href ? <a href={href}>{label}</a> : target ? <a onClick={go(target)}>{label}</a> : <a>{label}</a>}
                </li>
              ))}
            </ul>
          </div>

          <div className="gfoot-col">
            <h4>Follow Us</h4>
            <div className="gfoot-socials">
              {SOCIAL_LINKS.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  className="gfoot-social"
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="gfoot-bottom">
          <div className="gfoot-legal">
            {legalLinks.map(({ label, go: target, href }) => (
              <span key={label}>
                {href ? <a href={href}>{label}</a> : target ? <a onClick={go(target)}>{label}</a> : <a>{label}</a>}
              </span>
            ))}
          </div>
          <span className="gfoot-copy">© 2026 {wordmark}. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
