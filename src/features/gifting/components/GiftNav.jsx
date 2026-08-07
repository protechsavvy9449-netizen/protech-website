import { useState } from "react";
import { Link } from "react-router-dom";
import { SearchIcon, PhoneIcon, MailIcon, ArrowRightIcon } from "../../../components/ui/icons";
import { slugify } from "../../../lib/slug";
import { routes } from "../../../config/routes";
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL, CONTACT_EMAIL_GIFTING } from "../../../config/contact";
import { GNAV_CATS, GIFT_MEGA } from "../data/megaMenu";

export const GiftNav = ({ navigate, talkToSales }) => {
  const [openMenu, setOpenMenu] = useState(null);
  const [activeGroup, setActiveGroup] = useState(null);
  const mega = openMenu ? GIFT_MEGA[openMenu] : null;
  const panelGroups = activeGroup
    ? (mega || []).filter((g) => g.group === activeGroup)
    : mega || [];

  const handleCatEnter = (label) => {
    if (GIFT_MEGA[label]) {
      setOpenMenu(label);
      setActiveGroup(GIFT_MEGA[label][0]?.group ?? null);
    } else {
      setOpenMenu(null);
      setActiveGroup(null);
    }
  };

  return (
    <nav className="gn" onMouseLeave={() => { setOpenMenu(null); setActiveGroup(null); }}>
      <div className="gn-top">
        <button className="nav-logo" style={{ background: "none", border: "none", cursor: "pointer", fontSize: 24 }} onClick={() => navigate("home")}>
          <img src={`${import.meta.env.BASE_URL}logo.png`} alt="ProTechsavvy" className="nav-logo-img" />
          ProTech<span>savvy</span>
        </button>
        <div className="gn-search">
          <input placeholder="Search for products..." aria-label="Search products" />
          <span className="gn-search-btn"><SearchIcon size={17} /></span>
        </div>
        <div className="gn-actions">
          <button className="gn-sales" onClick={talkToSales}>Talk to Sales</button>
          <div className="gn-contact">
            <a href={`tel:${CONTACT_PHONE_TEL}`}><PhoneIcon size={13} /> {CONTACT_PHONE_DISPLAY}</a>
            <a href={`mailto:${CONTACT_EMAIL_GIFTING}`}><MailIcon size={13} /> {CONTACT_EMAIL_GIFTING}</a>
          </div>
        </div>
      </div>
      <div className="gn-cats">
        <div className="gn-cats-inner">
          {GNAV_CATS.map((c) => (
            <Link
              key={c.label}
              className={`gn-cat ${openMenu === c.label ? "gn-cat-open" : ""}`}
              to={routes.giftCategory(slugify(c.label))}
              onMouseEnter={() => handleCatEnter(c.label)}
            >
              {c.label}
            </Link>
          ))}
        </div>
      </div>
      {mega && (
        <div className="gn-mega">
          <div className="gn-mega-inner">
            <div className="gn-mega-sidebar">
              {mega.map((g) => (
                <div
                  key={g.group}
                  className={`gn-mega-sitem ${activeGroup === g.group ? "active" : ""}`}
                  onMouseEnter={() => setActiveGroup(g.group)}
                >
                  {g.group} <ArrowRightIcon size={13} />
                </div>
              ))}
            </div>
            <div className="gn-mega-panel">
              {panelGroups.map((g) => (
                <div key={g.group} className="gn-mega-panel-group">
                  <div className="gn-mega-panel-title">{g.group}</div>
                  <ul className="gn-mega-panel-list">
                    {g.items.map((it) => (
                      <li key={it}>
                        <Link to={routes.giftCategory(slugify(openMenu))}>{it}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};
