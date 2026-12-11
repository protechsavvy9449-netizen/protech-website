import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { GiftNav } from "../components/GiftNav";
import { GiftFooter } from "../components/GiftFooter";
import Breadcrumb from "../../../components/ui/Breadcrumb";
import { CheckIcon, ChevronLeftIcon } from "../../../components/ui/icons";
import { getProductBySlug, getRelatedProducts } from "../data/products";
import { getCategoryBySlug } from "../data/categories";
import { routes } from "../../../config/routes";
import { useDocumentMeta } from "../../../hooks/useDocumentMeta";
import GiftingNotFound from "../components/GiftingNotFound";
import GiftEnquiryForm from "../components/GiftEnquiryForm";
import GiftImage from "../GiftImage";
import ImgSlot from "../ImgSlot";
import { productImageCandidates } from "../giftImages";

function Gallery({ product }) {
  const [active, setActive] = useState(0);
  const images = product.images;

  if (images.length === 0) {
    return (
      <div className="pdp-gallery">
        <div className="pdp-gallery-main">
          <GiftImage
            srcList={productImageCandidates(product.name)}
            alt={product.name}
            fallback={<ImgSlot size={28} />}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="pdp-gallery">
      <div className="pdp-gallery-main">
        <img src={images[active]} alt={product.name} />
      </div>
      {images.length > 1 && (
        <div className="pdp-gallery-thumbs">
          {images.map((src, i) => (
            <button
              key={src}
              className={`pdp-gallery-thumb ${i === active ? "active" : ""}`}
              onClick={() => setActive(i)}
              aria-label={`View image ${i + 1}`}
            >
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function RelatedProducts({ related, categorySlug }) {
  if (related.length === 0) return null;
  return (
    <section className="pdp-related">
      <h2>Related Products</h2>
      <div className="pdp-related-grid">
        {related.map((p) => (
          <Link key={p.slug} to={routes.giftProduct(categorySlug, p.slug)} className="pdp-related-card">
            <div className="pdp-related-img">
              <GiftImage
                src={p.images[0]}
                srcList={p.images[0] ? undefined : productImageCandidates(p.name)}
                alt={p.name}
                fallback={<ImgSlot size={20} />}
              />
            </div>
            <span className="pdp-related-name">{p.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/**
 * @param {{ navigate: (pageKey: string, extra?: object) => void }} props
 */
export default function ProductDetailPage({ navigate }) {
  const { categorySlug, productSlug } = useParams();
  const category = getCategoryBySlug(categorySlug);
  const product = category ? getProductBySlug(categorySlug, productSlug) : undefined;
  useDocumentMeta({
    title: product ? `${product.name} — ${category.name} — ProTechSavvy` : "Product Not Found — ProTechSavvy",
  });

  if (!category || !product) {
    return (
      <GiftingNotFound
        navigate={navigate}
        title="Product Not Found"
        message="We couldn't find the gifting product you're looking for."
      />
    );
  }

  const related = getRelatedProducts(product, 4);

  return (
    <>
      <GiftNav navigate={navigate} talkToSales={() => navigate("gifting", { anchor: "gift-bulk" })} />

      <Breadcrumb
        items={[
          { label: "Gifting", href: routes.gifting() },
          { label: category.name, href: routes.giftCategory(category.slug) },
          { label: product.name },
        ]}
      />

      <section className="pdp">
        <div className="pdp-inner">
          <Gallery product={product} />

          <div className="pdp-info">
            <span className="pdp-category-tag">{category.name}</span>
            <h1>{product.name}</h1>
            <p className="pdp-desc">{product.description}</p>

            <div className="pdp-meta-row">
              <div className="pdp-meta">
                <span className="pdp-meta-label">MOQ</span>
                <span className="pdp-meta-value">{product.moq ? `${product.moq} units` : "Contact for MOQ"}</span>
              </div>
              <div className="pdp-meta">
                <span className="pdp-meta-label">Customizable</span>
                <span className="pdp-meta-value">{product.customizable ? "Yes — logo & branding" : "No"}</span>
              </div>
            </div>

            {product.features.length > 0 && (
              <div className="pdp-features">
                <h3>Features</h3>
                <ul>
                  {product.features.map((f) => (
                    <li key={f}><CheckIcon size={15} />{f}</li>
                  ))}
                </ul>
              </div>
            )}

            <Link to={routes.giftCategory(category.slug)} className="pdp-back">
              <ChevronLeftIcon size={15} /> Back to {category.name}
            </Link>
          </div>

          <div className="pdp-enquiry">
            <div className="enq-card">
              <div className="enq-card-label">Quick Enquiry</div>
              <h3>Enquire About This Product</h3>
              <GiftEnquiryForm product={product} />
            </div>
          </div>
        </div>
      </section>

      <RelatedProducts related={related} categorySlug={category.slug} />

      <GiftFooter navigate={navigate} />
    </>
  );
}
