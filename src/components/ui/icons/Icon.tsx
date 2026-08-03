import type { ReactNode, SVGProps } from "react";

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  /** Icon size in px (width and height). */
  size?: number;
  strokeWidth?: number;
}

interface BaseIconProps extends IconProps {
  children: ReactNode;
}

/**
 * Base SVG wrapper. Replaces `Ic` from App.jsx.
 * Attributes are identical, so rendered output is byte-for-byte the same.
 */
export function Icon({
  size = 16,
  strokeWidth = 1.8,
  children,
  ...rest
}: BaseIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}
