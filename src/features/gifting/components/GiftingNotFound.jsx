import { Link } from "react-router-dom";
import { GiftNav } from "./GiftNav";
import { GiftFooter } from "./GiftFooter";
import { routes } from "../../../config/routes";

/**
 * Friendly 404 for invalid category/product slugs within /gifting/*.
 * Keeps the same GiftNav/GiftFooter shell so it doesn't look like a
 * broken page — just an empty result within the section.
 */
export default function GiftingNotFound({ navigate, title, message }) {
  return (
    <>
      <GiftNav navigate={navigate} talkToSales={() => navigate("gifting", { anchor: "gift-bulk" })} />
      <section className="gift-404">
        <div className="gift-404-inner">
          <span className="gift-404-eyebrow">Gifting</span>
          <h1>{title}</h1>
          <p>{message}</p>
          <Link to={routes.gifting()} className="gift-404-cta">Back to Gifting</Link>
        </div>
      </section>
      <GiftFooter navigate={navigate} />
    </>
  );
}
