import { WarningTriangleIcon } from "../ui/icons";

interface ErrorStateProps {
  categoryLabel: string;
  onRetry: () => void;
  onRequestProposal: () => void;
}

/**
 * Shown only when a live fetch fails AND there's no last-good cache to fall
 * back to (see src/lib/posts.ts). Never renders the raw error message --
 * the real error is already console.error'd by the hook that caught it.
 */
export default function ErrorState({ categoryLabel, onRetry, onRequestProposal }: ErrorStateProps) {
  return (
    <div className="post-state post-state--error" role="alert">
      <WarningTriangleIcon size={26} />
      <h4>Couldn't Load {categoryLabel} Posts</h4>
      <p>Something went wrong reaching our content server. Please try again in a moment.</p>
      <div className="post-state-actions">
        <button type="button" className="btn-outline" onClick={onRetry}>Try Again</button>
        <button type="button" className="post-state-link" onClick={onRequestProposal}>Request a Proposal instead</button>
      </div>
    </div>
  );
}
