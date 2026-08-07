import { useLocation } from "react-router-dom";
import { getCourse } from "../data/courses";

/* ═══════════════════════════════════════════════════════════════════════════
   SET THIS BEFORE DEPLOYING
   ═══════════════════════════════════════════════════════════════════════════
   International format, digits only. No +, no spaces, no dashes.
   India: country code 91 followed by the 10-digit mobile number.

     +91 98765 43210   ->   "919876543210"

   MUST be a mobile number. 080-3153534 is a landline and WhatsApp will
   reject it — the link opens to an error page, which is worse than no
   button at all.
   ══════════════════════════════════════════════════════════════════════════ */
const WA_NUMBER = "919108042543"; // <-- REPLACE

const LABEL = "Chat with us";
const LABEL_PREFIX = "Need Help?";

const FloatingActions = () => {
  const { pathname } = useLocation();

  /* Pre-fill with the course name when we're on a course page, so enquiries
     arrive with context instead of a bare "hi". */
  const courseMatch = pathname.match(/^\/course\/(.+)$/);
  const course = courseMatch ? getCourse(courseMatch[1]) : null;

  const message = course
    ? `Hi ProtechSavvy, I'd like details on "${course.name}" — schedule, pricing and corporate batch options.`
    : `Hi ProtechSavvy, I'd like to know more about your corporate training programmes.`;

  const href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;

  if (import.meta.env.DEV) {
    if (WA_NUMBER === "919999999999") {
      console.warn("[FloatingActions] WA_NUMBER is still the placeholder — set a real mobile number.");
    } else if (!/^\d{10,15}$/.test(WA_NUMBER)) {
      console.warn("[FloatingActions] WA_NUMBER must be digits only, international format, no + or spaces.");
    }
  }

  return (
    <>
      <style>{`
        .pts-wa {
          position: fixed;
          right: 24px;
          bottom: 24px;
          z-index: 9000;
          display: flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
          font-family: 'DM Sans', system-ui, sans-serif;
        }
        .pts-wa-label {
          background: #fff;
          color: #0B1E3D;
          padding: 11px 18px;
          border-radius: 999px;
          font-size: 14.5px;
          white-space: nowrap;
          box-shadow: 0 4px 20px rgba(11,30,61,.16);
          opacity: 0;
          transform: translateX(10px);
          transition: opacity .25s ease, transform .25s ease;
          pointer-events: none;
        }
        .pts-wa-label b { font-weight: 600; }
        .pts-wa-label span { color: rgba(11,30,61,.55); font-weight: 400; }

        /* Visible by default on load so people notice it, then reveals on
           hover thereafter. */
        .pts-wa-label.show,
        .pts-wa:hover .pts-wa-label {
          opacity: 1;
          transform: translateX(0);
        }

        .pts-wa-btn {
          width: 58px;
          height: 58px;
          border-radius: 50%;
          background: #25D366;
          display: grid;
          place-items: center;
          box-shadow: 0 6px 22px rgba(37,211,102,.42);
          transition: transform .2s ease, box-shadow .2s ease;
          flex-shrink: 0;
        }
        .pts-wa:hover .pts-wa-btn {
          transform: scale(1.06);
          box-shadow: 0 8px 28px rgba(37,211,102,.55);
        }
        .pts-wa-btn svg { width: 32px; height: 32px; fill: #fff; }

        @media (max-width: 640px) {
          .pts-wa { right: 16px; bottom: 16px; gap: 9px; }
          .pts-wa-btn { width: 52px; height: 52px; }
          .pts-wa-btn svg { width: 29px; height: 29px; }
          /* Label would crowd a phone screen — icon only. */
          .pts-wa-label { display: none; }
        }

        @media (prefers-reduced-motion: reduce) {
          .pts-wa-label, .pts-wa-btn { transition: none; }
        }
      `}</style>

      <a
        className="pts-wa"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with ProtechSavvy on WhatsApp"
      >
        <span className="pts-wa-label show">
          <span>{LABEL_PREFIX}</span> <b>{LABEL}</b>
        </span>
        <span className="pts-wa-btn">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884a9.82 9.82 0 016.988 2.898 9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.465 3.488" />
          </svg>
        </span>
      </a>
    </>
  );
};

export default FloatingActions;