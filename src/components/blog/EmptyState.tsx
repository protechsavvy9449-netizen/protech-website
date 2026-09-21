import { ImageSlotIcon } from "../ui/icons";

interface EmptyStateProps {
  categoryLabel: string;
}

export default function EmptyState({ categoryLabel }: EmptyStateProps) {
  return (
    <div className="post-state post-state--empty">
      <ImageSlotIcon size={28} />
      <h4>New {categoryLabel} Stories Are on the Way</h4>
      <p>We're preparing our first {categoryLabel.toLowerCase()} posts. Check back soon.</p>
    </div>
  );
}
