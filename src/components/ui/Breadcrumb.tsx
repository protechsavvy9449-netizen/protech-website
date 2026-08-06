import { Link } from "react-router-dom";
import { ChevronRightIcon } from "./icons";

export type Crumb = {
  label: string;
  /** Omit on the last (current) crumb — it renders as plain text, not a link. */
  href?: string;
};

/**
 * Reusable breadcrumb trail. Reuses the existing `.breadcrumb` styling
 * from legacy-global.css (already used by CourseDetailPage) so it looks
 * identical across the site without new CSS.
 */
export default function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <div className="breadcrumb">
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        return (
          <span key={`${item.label}-${i}`} style={{ display: "contents" }}>
            {item.href && !isLast ? (
              <Link to={item.href}>{item.label}</Link>
            ) : (
              <span style={isLast ? { color: "var(--ink)" } : undefined}>{item.label}</span>
            )}
            {!isLast && (
              <span className="bc-sep">
                <ChevronRightIcon size={12} />
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}
