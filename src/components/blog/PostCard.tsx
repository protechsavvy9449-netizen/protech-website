import { Link } from "react-router-dom";
import { CalendarIcon, ClockIcon } from "../ui/icons";
import { routes } from "../../config/routes";
import { getBlogSection } from "../../config/blog";
import type { PostSummary } from "../../types/posts";

const DATE_FMT = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

function initials(name: string): string {
  return name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
}

interface PostCardProps {
  post: PostSummary;
  variant?: "featured" | "compact";
  /** The category chip ("Training") tells a reader what kind of post this
   *  is when the /blog index lists posts from more than one section in
   *  the future. It's redundant -- and was showing up as unwanted
   *  duplicate labeling -- on a single-category page like /training,
   *  where the section heading above the grid already says so. Defaults
   *  to shown so /blog's listing is unaffected. */
  showCategoryChip?: boolean;
}

/**
 * One post preview card. `variant="featured"` is the large image-left /
 * details-right layout for a section's newest post; "compact" is the grid
 * card. Both share the same data shape and image treatment (16:9, lazy,
 * fixed aspect-ratio box so nothing shifts while it loads).
 */
export default function PostCard({ post, variant = "compact", showCategoryChip = true }: PostCardProps) {
  const section = getBlogSection(post.category);
  const href = routes.blogPost(post.category, post.slug);

  return (
    <Link
      to={href}
      className={`post-card post-card--${variant}`}
    >
      <span className="post-card-media">
        {post.image ? (
          <img
            src={post.image}
            alt={post.imageAlt || post.title}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="post-card-media-empty" aria-hidden="true" />
        )}
        {showCategoryChip && section && <span className="post-card-chip">{section.label}</span>}
      </span>

      <span className="post-card-body">
        <span className="post-card-title">{post.title}</span>
        <span className="post-card-excerpt">{post.excerpt}</span>
        <span className="post-card-meta">
          <span className="post-card-author">
            <span className="post-card-avatar" aria-hidden="true">
              {post.author?.avatar ? (
                <img src={post.author.avatar} alt="" loading="lazy" />
              ) : (
                <span>{post.author ? initials(post.author.name) : "PT"}</span>
              )}
            </span>
            {post.author?.name ?? "ProTechSavvy Team"}
          </span>
          <span className="post-card-meta-sep" aria-hidden="true">·</span>
          <span className="post-card-date"><CalendarIcon size={12} />{DATE_FMT.format(new Date(post.date))}</span>
          <span className="post-card-meta-sep" aria-hidden="true">·</span>
          <span className="post-card-readtime"><ClockIcon size={12} />{post.readTimeMinutes} min read</span>
        </span>
      </span>
    </Link>
  );
}
