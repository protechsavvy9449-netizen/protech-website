import {
  PinIcon,
  PhoneIcon,
  MailIcon,
  InstagramIcon,
  FacebookIcon,
  TwitterIcon,
  LinkedInIcon,
  PinterestIcon,
  YouTubeIcon,
} from "../../../components/ui/icons";
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL, CONTACT_EMAIL_GIFTING } from "../../../config/contact";

const GIFT_QLINKS = ["Shipping & Delivery", "Refunds & Returns", "Printing Methods", "Help Center", "Contact Us", "Blogs"];

export const GiftFooter = ({ navigate }) => (
  <footer className="gfoot">
    <div className="gfoot-inner">
      <div className="gfoot-grid">
        <div className="gfoot-brand">
          <button className="gfoot-logo" onClick={() => navigate("home")}>
            <img src={`${import.meta.env.BASE_URL}logo.png`} alt="ProTechsavvy" className="nav-logo-img" />
            ProTech<span>savvy</span>
          </button>
          <p className="gfoot-desc">A B2B corporate gifting platform bridging brands and trusted suppliers — making it simple to discover, customise, and source premium gifts at scale.</p>
          <div className="gfoot-contact-h">Our Contact</div>
          <div className="gfoot-cline"><PinIcon size={14} />Corporate Office — Bengaluru, Karnataka, India</div>
          <div className="gfoot-cline"><PhoneIcon size={14} /><a href={`tel:${CONTACT_PHONE_TEL}`} style={{ color: "inherit", textDecoration: "none" }}>{CONTACT_PHONE_DISPLAY}</a></div>
          <div className="gfoot-cline"><MailIcon size={14} />{CONTACT_EMAIL_GIFTING}</div>
        </div>
        <div className="gfoot-col">
          <h4>Quick Links</h4>
          <ul>{GIFT_QLINKS.map(l => <li key={l}><a>{l}</a></li>)}</ul>
        </div>
        <div className="gfoot-col">
          <h4>Stay in the Know</h4>
          <div className="gfoot-sub">
            <input placeholder="example@example.com" aria-label="Email address" />
            <button>SUBSCRIBE</button>
          </div>
          <p className="gfoot-subnote">By subscribing you acknowledge that you've read ProTechsavvy's Privacy Policy and agree to its terms.</p>
          <div className="gfoot-socials">
            <span className="gfoot-social"><InstagramIcon /></span>
            <span className="gfoot-social"><FacebookIcon /></span>
            <span className="gfoot-social"><TwitterIcon /></span>
            <span className="gfoot-social"><LinkedInIcon /></span>
            <span className="gfoot-social"><PinterestIcon /></span>
            <span className="gfoot-social"><YouTubeIcon /></span>
          </div>
        </div>
      </div>
      <div className="gfoot-bottom">
        <span className="gfoot-copy">© 2026 ProTechsavvy. All rights reserved.</span>
        <div className="gfoot-legal"><a>Privacy Policy</a><a>Terms of Use</a><a>Sitemap</a></div>
      </div>
    </div>
  </footer>
);
