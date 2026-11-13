import { GiftNav } from "../components/GiftNav";
import { GiftFooter } from "../components/GiftFooter";
import Breadcrumb from "../../../components/ui/Breadcrumb";
import { useDocumentMeta } from "../../../hooks/useDocumentMeta";
import { routes } from "../../../config/routes";
import { site } from "../../../config/site";
import {
  BRANDING_GROUPS,
  BRANDING_METHOD_TABLE,
  BRANDING_RECOMMEND_STEPS,
  BRANDING_ARTWORK_GUIDELINES,
  BRANDING_CTA_CHECKLIST,
  BRANDING_COMMERCIAL_NOTES,
} from "../../../data/brandingMethods";

const SITE_ORIGIN = "https://www.protechsavvy.com";
const ASSET = (name) => `${import.meta.env.BASE_URL}assets/branding/${name}`;

/**
 * One branding method. Deliberately text-only -- there are 17 of these
 * and the page ships exactly three photos total (hero, mid-page break,
 * closing CTA), so method cards lean on typography and the tagline pill
 * for visual interest rather than an image slot or empty placeholder box.
 */
function BrandingMethodCard({ method }) {
  return (
    <article className="bm-method-card">
      <div className="bm-method-hdr">
        <span className="bm-method-num">{String(method.num).padStart(2, "0")}</span>
        <h3 className="bm-method-name">{method.name}</h3>
      </div>
      <span className="bm-method-tagline">{method.tagline}</span>
      <p className="bm-method-desc">{method.description}</p>

      <div className="bm-method-block">
        <div className="bm-method-block-label">Best suited to</div>
        <p>{method.bestSuitedTo}</p>
      </div>

      <div className="bm-method-block">
        <div className="bm-method-block-label">Advantages</div>
        <ul className="bm-method-adv">
          {method.advantages.map((a, i) => <li key={i}>{a}</li>)}
        </ul>
      </div>

      <p className="bm-method-note">
        <span className="bm-method-note-label">Production note</span>
        {method.productionNote}
      </p>
    </article>
  );
}

export default function BrandingMethodsPage({ navigate }) {
  useDocumentMeta({
    title: "Product Branding Methods — ProTechSavvy",
    description: "A practical guide to the branding and customisation methods available through ProTechSavvy — screen printing, engraving, embroidery, UV printing and more.",
    canonical: `${SITE_ORIGIN}${routes.printingMethods()}`,
  });

  const talkToSales = () => navigate("gifting", { anchor: "gift-bulk" });

  return (
    <>
      <GiftNav navigate={navigate} talkToSales={talkToSales} />

      <Breadcrumb
        items={[
          { label: "Gifting", href: routes.gifting() },
          { label: "Product Branding Methods" },
        ]}
      />

      <section className="bm-hero">
        <div className="bm-hero-grid">
          <div className="bm-hero-copy">
            <h1>Product Branding Methods</h1>
            <p>A practical guide to the branding and customisation methods available through {site.name}.</p>
            <p>A corporate gift should feel considered, not simply labelled. We select the branding method around the product material, shape, finish, order quantity and artwork so the final result looks professional and suits how the gift will be used.</p>
            <p>Share your logo, preferred products, quantity, delivery locations and required delivery date. Our team can recommend a suitable branding method and confirm the branding area, colour, finish and production timeline before production.</p>
          </div>
          <div className="bm-hero-img">
            <img
              src={ASSET("branded-merch-flat-lay.jpg")}
              alt="Flat lay of branded corporate gifts featuring a matching geometric logo print: a kraft mailer box, insulated water bottle, folded T-shirt, notebook, pen, canvas tote bag and lanyard, all in a coordinated navy, terracotta and cream colour scheme."
              loading="eager"
              decoding="async"
            />
          </div>
        </div>

        {/* Kept inside .bm-hero (rather than overlapping into the section
            below via a negative margin, as before) so the callout sits
            entirely on the hero's cream background -- the previous
            negative-margin overlap put the hero's own border-bottom, and
            the cream/ivory colour change beneath it, straight through the
            middle of the box. */}
        <div className="bm-callout">
          <strong>Important:</strong> Branding availability depends on the product material, surface coating, artwork, quantity, print area and sample approval. Methods are offered through our production network unless specifically confirmed as being produced in-house.
        </div>
      </section>

      {BRANDING_GROUPS.map((group, gi) => (
        <section key={group.id} id={group.id} className="bm-group">
          <div className="bm-group-hdr">
            <div className="bm-group-eyebrow">Branding Methods</div>
            <h2 className="bm-group-title">{group.title}</h2>
            <div className="bm-group-count">
              {group.methods.length} method{group.methods.length > 1 ? "s" : ""} · {String(group.methods[0].num).padStart(2, "0")}–{String(group.methods[group.methods.length - 1].num).padStart(2, "0")}
            </div>
          </div>
          <div className="bm-method-grid">
            {group.methods.map((m) => (
              <BrandingMethodCard key={m.num} method={m} />
            ))}
          </div>

          {/* Photo break between the first and second groups -- the
              unboxed-gift-box shot suits the move into premium/executive
              finishing methods (debossing, hot foil, doming) that follow. */}
          {gi === 0 && (
            <div className="bm-photo-break">
              <img
                src={ASSET("branded-gift-box-unboxed.jpg")}
                alt="An opened kraft gift box lined with wood-wool packaging, containing a folded navy T-shirt, an insulated bottle, a notebook and pen, and a printed card, each carrying the same geometric sun-and-mountain logo motif."
                loading="lazy"
                decoding="async"
              />
            </div>
          )}

          {/* Text-only break between the second and third groups -- with
              only one photo available for the whole run of 17 method
              cards, a second image here isn't an option (see constraints),
              so this uses the same pull-quote device as .company-proof
              elsewhere on the site: an existing line from the source
              document's "Our Branding Approach" section, promoted here to
              give the page a visual rest between two dense card groups
              instead of letting three groups run together unbroken. */}
          {gi === 1 && (
            <div className="bm-pullquote">
              <p>We match the branding method to the product, material, quantity and intended use so your branding looks right and performs as expected.</p>
            </div>
          )}
        </section>
      ))}

      <section className="bm-group">
        <div className="bm-group-hdr">
          <h2 className="bm-group-title">Which Branding Method Should You Choose?</h2>
          <p style={{ fontSize: 14.5, color: "var(--muted)", marginTop: 8, maxWidth: 720 }}>
            The right method depends on the product, material, shape, artwork, quantity, finish and intended use.
          </p>
        </div>
        <div className="bm-table-wrap">
          <table className="bm-table">
            <thead>
              <tr>
                <th>Requirement</th>
                <th>Methods to Consider</th>
              </tr>
            </thead>
            <tbody>
              {BRANDING_METHOD_TABLE.map((row) => (
                <tr key={row.requirement}>
                  <td>{row.requirement}</td>
                  <td>{row.methods}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bm-group">
        <div className="bm-group-hdr">
          <h2 className="bm-group-title">How We Recommend a Branding Method</h2>
          <p style={{ fontSize: 14.5, color: "var(--muted)", marginTop: 8 }}>Before production, we consider:</p>
        </div>
        <div className="bm-steps">
          {BRANDING_RECOMMEND_STEPS.map((step, i) => (
            <div key={step.title} className="bm-step">
              <span className="bm-step-num">{i + 1}</span>
              <div>
                <div className="bm-step-title">{step.title}</div>
                <p className="bm-step-detail">{step.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bm-group">
        <div className="bm-group-hdr">
          <h2 className="bm-group-title">Artwork &amp; Approval Guidelines</h2>
        </div>
        <ul className="bm-list">
          {BRANDING_ARTWORK_GUIDELINES.map((g, i) => <li key={i}>{g}</li>)}
        </ul>
      </section>

      <section className="bm-group">
        <div className="bm-group-hdr">
          <h2 className="bm-group-title">Our Branding Approach</h2>
        </div>
        <div className="bm-prose">
          <p>We do more than place a logo on a product.</p>
          <p>We match the branding method to the product, material, quantity and intended use so your branding looks right and performs as expected.</p>
          <p>Whether you need a bold logo for a large employee order, subtle engraving for an executive gift, full-colour branding for a launch kit or a premium finish for custom packaging, we can help identify a suitable production method.</p>
        </div>
      </section>

      <section className="bm-cta">
        <div className="bm-cta-inner">
          <div className="bm-cta-copy">
            <h2>Not Sure Which Branding Method Is Right?</h2>
            <p>Share your:</p>
            <ul className="bm-cta-list">
              {BRANDING_CTA_CHECKLIST.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <p>Our team can recommend a suitable branding method and help review the branding placement before production.</p>
            <p style={{ fontStyle: "italic", color: "#fff", marginTop: 4, marginBottom: 22 }}>Let's create corporate gifts that carry your brand well.</p>
            <button className="bm-cta-btn" onClick={talkToSales}>Talk to Sales</button>
          </div>
          <div className="bm-cta-img">
            <img
              src={ASSET("screen-printed-tees-sorted-by-size.jpg")}
              alt="Stacks of screen-printed T-shirts in navy, grey, teal and white, folded and sorted by size label from S to XL, arranged on a workroom table alongside kraft shipping boxes and packaging ready for a bulk order."
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </section>

      <section className="bm-group" style={{ paddingTop: 32, paddingBottom: 48 }}>
        <div className="bm-fineprint">
          <p style={{ fontWeight: 600, color: "var(--navy)", fontSize: 13.5 }}>Production &amp; Commercial Note</p>
          <p>All customisation is subject to: {BRANDING_COMMERCIAL_NOTES.join(" · ")}.</p>
          <p>Equipment examples describe production methods and equipment classes. They are not purchasing recommendations.</p>
        </div>
      </section>

      <GiftFooter navigate={navigate} />
    </>
  );
}
