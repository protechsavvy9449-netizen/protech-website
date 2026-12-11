import { Link, useParams } from "react-router-dom";
import { GiftNav } from "../components/GiftNav";
import { GiftFooter } from "../components/GiftFooter";
import Breadcrumb from "../../../components/ui/Breadcrumb";
import { ArrowRightIcon } from "../../../components/ui/icons";
import { getCategoryBySlug } from "../data/categories";
import { getProductsByCategory } from "../data/products";
import { routes } from "../../../config/routes";
import { useDocumentMeta } from "../../../hooks/useDocumentMeta";
import GiftingNotFound from "../components/GiftingNotFound";
import GiftImage from "../GiftImage";
import ImgSlot from "../ImgSlot";
import { productImageCandidates } from "../giftImages";

function ProductCard({ product, categorySlug }) {
  return (
    <Link to={routes.giftProduct(categorySlug, product.slug)} className="pgrid-card">
      <div className="pgrid-img">
        <GiftImage
          src={product.images[0]}
          srcList={product.images[0] ? undefined : productImageCandidates(product.name)}
          alt={product.name}
          fallback={<ImgSlot size={24} />}
        />
      </div>
      <div className="pgrid-body">
        <span className="pgrid-name">{product.name}</span>
        <p className="pgrid-desc">{product.description}</p>
        <div className="pgrid-foot">
          <span className="pgrid-view">View Details <ArrowRightIcon size={13} /></span>
        </div>
      </div>
    </Link>
  );
}

/**
 * @param {{ navigate: (pageKey: string, extra?: object) => void }} props
 *   `navigate` is the same friendly-key wrapper (navigate("home"), navigate("gifting"))
 *   that every other page in App.jsx receives from InnerApp — kept consistent so
 *   GiftNav/GiftFooter (which expect that wrapper) work unmodified here too.
 */
export default function CategoryPage({ navigate }) {
  const { categorySlug } = useParams();
  const category = getCategoryBySlug(categorySlug);
  useDocumentMeta({
    title: category ? `${category.name} — Corporate Gifting — ProTechSavvy` : "Category Not Found — ProTechSavvy",
    description: category?.description,
  });

  if (!category) {
    return (
      <GiftingNotFound
        navigate={navigate}
        title="Category Not Found"
        message="We couldn't find the gifting category you're looking for."
      />
    );
  }

  // Placeholder entries with no photos yet render as an empty box with
  // nothing to click into meaningfully -- hide them from the grid until
  // extract-products.mjs (or a hand edit) gives them real images.
  const products = getProductsByCategory(category.slug).filter((p) => p.images.length > 0);

  return (
    <>
      <GiftNav navigate={navigate} talkToSales={() => navigate("gifting", { anchor: "gift-bulk" })} />

      <Breadcrumb
        items={[
          { label: "Gifting", href: routes.gifting() },
          { label: category.name },
        ]}
      />

      <section className="pcat-hero">
        <div className="pcat-hero-inner">
          <h1>{category.name}</h1>
          <p>{category.description}</p>
        </div>
      </section>

      <section className="pgrid-section">
        <div className="pgrid-inner">
          {products.length === 0 ? (
            <div className="pgrid-empty">
              <h3>No products listed yet</h3>
              <p>We're adding products to this category. In the meantime, tell us what you're looking for and we'll get back to you.</p>
              <Link to={routes.gifting()} className="pgrid-empty-cta">Back to Gifting</Link>
            </div>
          ) : (
            <div className="pgrid-grid">
              {products.map((p) => (
                <ProductCard key={p.slug} product={p} categorySlug={category.slug} />
              ))}
            </div>
          )}
        </div>
      </section>

      <GiftFooter navigate={navigate} />
    </>
  );
}
