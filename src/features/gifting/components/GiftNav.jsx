import { Link, useLocation } from "react-router-dom";
import { SearchIcon } from "../../../components/ui/icons";
import { slugify } from "../../../lib/slug";
import { routes } from "../../../config/routes";
import { asset } from "../../../config/env";
import { GNAV_CATS } from "../data/megaMenu";

export const GiftNav = ({ navigate, talkToSales }) => {
  const { pathname } = useLocation();

  return (
    <nav className="gn">
      <div className="gn-top">
        <button className="nav-logo" style={{ background: "none", border: "none", cursor: "pointer" }} onClick={() => navigate("home")}>
          <img src={asset("logo.svg")} alt="ProTechSavvy" className="nav-logo-img" />
        </button>
        <div className="gn-search">
          <input placeholder="Search for products..." aria-label="Search products" />
          <span className="gn-search-btn"><SearchIcon size={17} /></span>
        </div>
        <div className="gn-actions">
          <button className="gn-sales" onClick={talkToSales}>Talk to Sales</button>
        </div>
      </div>
      <div className="gn-cats">
        <div className="gn-cats-inner">
          {GNAV_CATS.map((c) => {
            const href = routes.giftCategory(slugify(c.label));
            return (
              <Link
                key={c.label}
                className={`gn-cat ${pathname === href ? "gn-cat-open" : ""}`}
                to={href}
              >
                {c.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
