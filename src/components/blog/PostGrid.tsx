import PostCard from "./PostCard";
import PostCardSkeleton from "./PostCardSkeleton";
import EmptyState from "./EmptyState";
import ErrorState from "./ErrorState";
import { getBlogSection } from "../../config/blog";
import type { FetchStatus, PostSummary, PostCategory } from "../../types/posts";

interface PostGridProps {
  status: FetchStatus;
  posts: PostSummary[];
  category: PostCategory;
  onRetry: () => void;
  onRequestProposal: () => void;
  skeletonCount?: number;
  showCategoryChip?: boolean;
}

/**
 * Renders exactly one of: skeleton grid (loading), ErrorState, EmptyState,
 * or the responsive post grid. Never a spinner-only screen, never more than
 * one of these at once.
 */
export default function PostGrid({
  status,
  posts,
  category,
  onRetry,
  onRequestProposal,
  skeletonCount = 6,
  showCategoryChip = true,
}: PostGridProps) {
  const section = getBlogSection(category);

  if (status === "loading") {
    return (
      <div className="post-grid">
        {Array.from({ length: skeletonCount }, (_, i) => (
          <PostCardSkeleton key={i} variant="compact" />
        ))}
      </div>
    );
  }

  if (status === "error") {
    return (
      <ErrorState
        categoryLabel={section?.label ?? category}
        onRetry={onRetry}
        onRequestProposal={onRequestProposal}
      />
    );
  }

  if (posts.length === 0) {
    return <EmptyState categoryLabel={section?.label ?? category} />;
  }

  return (
    <div className="post-grid">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} variant="compact" showCategoryChip={showCategoryChip} />
      ))}
    </div>
  );
}
