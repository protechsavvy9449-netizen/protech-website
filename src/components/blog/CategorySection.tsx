import { Link } from "react-router-dom";
import { ArrowRightIcon } from "../ui/icons";
import { routes } from "../../config/routes";
import { usePostsByCategory } from "../../hooks/usePosts";
import PostCard from "./PostCard";
import PostCardSkeleton from "./PostCardSkeleton";
import PostGrid from "./PostGrid";
import type { PostCategory } from "../../types/posts";

interface CategorySectionProps {
  slug: PostCategory;
  eyebrow: string;
  title: string;
  description: string;
  /** How many posts to show in the grid, in addition to the featured one. */
  gridCount?: number;
  onRequestProposal: () => void;
  /** Show the "Training" chip on each card. Pass false when this section
   *  is the only category on the page (e.g. embedded on /training) -- the
   *  section heading already says so, so the chip is just a redundant
   *  duplicate label there. Defaults to shown, matching /blog's listing
   *  where the chip carries real meaning. */
  showCategoryChip?: boolean;
}

/**
 * The one shared section used on /blog and appended to the bottom of
 * /training (its own category only). Owns its own fetch via
 * usePostsByCategory so the section loads/errors/retries independently
 * of the rest of the page.
 */
export default function CategorySection({
  slug,
  eyebrow,
  title,
  description,
  gridCount = 5,
  onRequestProposal,
  showCategoryChip = true,
}: CategorySectionProps) {
  const { status, posts, retry } = usePostsByCategory(slug, { limit: gridCount + 1 });
  const [featured, ...rest] = posts;

  return (
    <section className="blog-cat-section" id={slug} aria-labelledby={`${slug}-heading`}>
      <div className="blog-cat-section-inner">
        <div className="blog-cat-section-hdr">
          {eyebrow && <span className="blog-cat-section-eyebrow">{eyebrow}</span>}
          <h2 id={`${slug}-heading`} className="blog-cat-section-title">{title}</h2>
          <p className="blog-cat-section-desc">{description}</p>
        </div>

        {status === "loading" && (
          <>
            <PostCardSkeleton variant="featured" />
            <div className="post-grid">
              {Array.from({ length: gridCount }, (_, i) => <PostCardSkeleton key={i} variant="compact" />)}
            </div>
          </>
        )}

        {status !== "loading" && featured && (
          <PostCard post={featured} variant="featured" showCategoryChip={showCategoryChip} />
        )}

        {status !== "loading" && (
          <PostGrid
            status={status}
            posts={rest}
            category={slug}
            onRetry={retry}
            onRequestProposal={onRequestProposal}
            showCategoryChip={showCategoryChip}
          />
        )}

        <Link className="blog-cat-section-viewall" to={routes.blogSection(slug)}>
          View all {title} posts <ArrowRightIcon size={14} />
        </Link>
      </div>
    </section>
  );
}
