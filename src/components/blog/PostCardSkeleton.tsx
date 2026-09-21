interface PostCardSkeletonProps {
  variant?: "featured" | "compact";
}

/** Shimmer placeholder matching PostCard's exact box dimensions, so the
 *  loading -> loaded swap causes zero layout shift. */
export default function PostCardSkeleton({ variant = "compact" }: PostCardSkeletonProps) {
  return (
    <div className={`post-card-skel post-card-skel--${variant}`} aria-hidden="true">
      <div className="post-card-skel-media" />
      <div className="post-card-skel-body">
        <div className="post-card-skel-line post-card-skel-line--title" />
        <div className="post-card-skel-line post-card-skel-line--title short" />
        <div className="post-card-skel-line post-card-skel-line--text" />
        <div className="post-card-skel-line post-card-skel-line--text short" />
        <div className="post-card-skel-line post-card-skel-line--meta" />
      </div>
    </div>
  );
}
