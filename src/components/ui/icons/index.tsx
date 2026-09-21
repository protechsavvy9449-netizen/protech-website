/**
 * Every icon from App.jsx, paths copied verbatim.
 *
 * Duplicates collapsed (identical paths, only the default size differed):
 *   IcPin   + IcPinSmall   -> PinIcon
 *   IcClock + IcClockSmall -> ClockIcon
 *   IcChevR + FcChevR      -> ChevronRightIcon
 * Call sites pass an explicit size, so output is unchanged.
 *
 * See ICON_MAP.md for the full old -> new name table.
 */

import { Icon, type IconProps } from "./Icon";

export { Icon };
export type { IconProps };

/* ── Contact & general ─────────────────────────────────────────────── */

export const MailIcon = ({ size = 14, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="M2 4l10 9 10-9" />
  </Icon>
);

export const PhoneIcon = ({ size = 14, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6 19.8 19.8 0 01-3-8.6A2 2 0 014.2 2h3a2 2 0 012 1.7c.1 1 .4 2 .7 2.8a2 2 0 01-.4 2.1L7 11.9a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.8.3 1.7.6 2.8.7A2 2 0 0122 16.9z" />
  </Icon>
);

export const GlobeIcon = ({ size = 14, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20" />
  </Icon>
);

export const PinIcon = ({ size = 16, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
    <circle cx="12" cy="10" r="3" />
  </Icon>
);

export const ClockIcon = ({ size = 26, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4l3 3" />
  </Icon>
);

export const CalendarIcon = ({ size = 14, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </Icon>
);

/* ── Chevrons & arrows ─────────────────────────────────────────────── */

export const ChevronDownIcon = ({ size = 14, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M6 9l6 6 6-6" />
  </Icon>
);

export const ChevronRightIcon = ({ size = 14, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M9 18l6-6-6-6" />
  </Icon>
);

export const ChevronLeftIcon = ({
  size = 16,
  strokeWidth = 1.9,
  ...p
}: IconProps) => (
  <Icon size={size} strokeWidth={strokeWidth} {...p}>
    <path d="M15 18l-6-6 6-6" />
  </Icon>
);

export const ArrowRightIcon = ({ size = 16, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M5 12h14M12 5l7 7-7 7" />
  </Icon>
);

export const CloseIcon = ({ size = 18, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M18 6L6 18M6 6l12 12" />
  </Icon>
);

export const CheckIcon = ({ size = 20, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M20 6L9 17l-5-5" />
  </Icon>
);

export const WarningTriangleIcon = ({ size = 20, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
    <path d="M12 9v4M12 17h.01" />
  </Icon>
);

export const ShareIcon = ({ size = 18, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4" />
  </Icon>
);

export const LinkIcon = ({ size = 18, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M9 17H7a5 5 0 010-10h2M15 7h2a5 5 0 010 10h-2M8 12h8" />
  </Icon>
);

export const WhatsAppIcon = ({ size = 18, ...p }: IconProps) => (
  <Icon size={size} strokeWidth={0} fill="currentColor" {...p}>
    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.19.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.87 1.22 3.07.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.34z" />
    <path d="M12.05 2A9.94 9.94 0 002.1 11.94c0 1.76.46 3.46 1.33 4.96L2 22l5.27-1.38a9.9 9.9 0 004.78 1.22h.01c5.5 0 9.94-4.44 9.94-9.9A9.87 9.87 0 0012.05 2z" />
  </Icon>
);

/* ── Domain ────────────────────────────────────────────────────────── */

export const CloudIcon = ({ size = 22, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M18 10h-1.26A8 8 0 109 20h9a5 5 0 000-10z" />
  </Icon>
);

export const ClipboardIcon = ({ size = 22, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <rect x="8" y="2" width="8" height="4" rx="1" />
    <path d="M8 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V4a2 2 0 00-2-2h-2" />
    <path d="M9 12h6M9 16h4" />
  </Icon>
);

export const AwardIcon = ({ size = 22, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <circle cx="12" cy="9" r="6" />
    <path d="M8.56 14.44L7 22l5-2.5L17 22l-1.56-7.56" />
  </Icon>
);

export const TargetIcon = ({ size = 22, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="5.5" />
    <circle cx="12" cy="12" r="1" fill="white" stroke="none" />
  </Icon>
);

export const LockIcon = ({ size = 16, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <rect x="5" y="11" width="14" height="11" rx="2" />
    <path d="M8 11V7a4 4 0 018 0v4" />
  </Icon>
);

export const TrendIcon = ({ size = 14, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M22 7l-8.5 8.5-5-5L2 17" />
    <path d="M16 7h6v6" />
  </Icon>
);

export const FlaskIcon = ({ size = 18, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M9 3h6M7 3l-1.5 9h13L17 3" />
    <path d="M5.5 12l-1.5 7a1 1 0 001 1h14a1 1 0 001-1l-1.5-7" />
  </Icon>
);

export const MonitorIcon = ({ size = 18, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <rect x="2" y="3" width="20" height="14" rx="2" />
    <path d="M8 21h8M12 17v4" />
  </Icon>
);

export const ZapIcon = ({ size = 16, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M13 2L3 14h9l-1 8 10-12h-9z" />
  </Icon>
);

export const EditIcon = ({ size = 20, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
    <path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
  </Icon>
);

export const HeartIcon = ({ size = 20, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
  </Icon>
);

export const PlayIcon = ({ size = 14, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <circle cx="12" cy="12" r="10" />
    <path d="M10 8l6 4-6 4V8z" fill="currentColor" stroke="none" />
  </Icon>
);

export const StepsIcon = ({ size = 14, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M5 12h14M12 5l7 7-7 7" />
  </Icon>
);

export const BriefcaseIcon = ({ size = 13, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <rect x="2" y="7" width="20" height="14" rx="2" />
    <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
  </Icon>
);

/* ── Gifting ───────────────────────────────────────────────────────── */

export const GiftIcon = ({ size = 18, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <rect x="3" y="8" width="18" height="4" rx="1" />
    <path d="M5 12v8a1 1 0 001 1h12a1 1 0 001-1v-8M12 8v13" />
    <path d="M12 8c-2-4-7-3-6 0 .6 1.8 4 1.5 6 0zm0 0c2-4 7-3 6 0-.6 1.8-4 1.5-6 0z" />
  </Icon>
);

export const LeafIcon = ({ size = 16, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M11 20A7 7 0 019.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" />
    <path d="M2 21c0-3 1.85-5.36 5.08-6" />
  </Icon>
);

export const BoxIcon = ({ size = 16, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M21 8V6a1 1 0 00-.55-.89l-8-4a1 1 0 00-.9 0l-8 4A1 1 0 003 6v12a1 1 0 00.55.89l8 4a1 1 0 00.9 0l8-4A1 1 0 0021 18v-4" />
    <path d="M3.27 6.96L12 12l8.73-5.04M12 22V12" />
  </Icon>
);

export const SparkIcon = ({ size = 16, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M12 2l2.1 5.9L20 10l-5.9 2.1L12 18l-2.1-5.9L4 10l5.9-2.1z" />
  </Icon>
);

export const TagIcon = ({ size = 16, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M20.6 13.4L11 3.8A2 2 0 009.6 3H4a1 1 0 00-1 1v5.6c0 .53.21 1.04.59 1.41l9.6 9.6a2 2 0 002.82 0l4.6-4.6a2 2 0 000-2.6z" />
    <circle cx="7.5" cy="7.5" r="1.2" />
  </Icon>
);

export const SearchIcon = ({ size = 18, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4.3-4.3" />
  </Icon>
);

export const CartIcon = ({ size = 22, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
    <path d="M3 6h18M16 10a4 4 0 01-8 0" />
  </Icon>
);

export const TruckIcon = ({ size = 20, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <rect x="1" y="3" width="15" height="13" rx="1" />
    <path d="M16 8h4l3 3v5h-7z" />
    <circle cx="5.5" cy="18.5" r="2" />
    <circle cx="18.5" cy="18.5" r="2" />
  </Icon>
);

export const ImageSlotIcon = ({ size = 24, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <path d="M21 15l-5-5L5 21" />
  </Icon>
);

/* ── SkillStream ───────────────────────────────────────────────────── */

export const OnboardIcon = ({ size = 26, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <circle cx="9" cy="7" r="3.2" />
    <path d="M3.5 21v-1.5a5.5 5.5 0 0111 0V21" />
    <path d="M17 8h5M19.5 5.5v5" />
  </Icon>
);

export const LateralIcon = ({ size = 26, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M2.5 3.5h19" />
    <rect x="4.5" y="3.5" width="15" height="10.5" rx="1" />
    <path d="M8.5 8h7M8.5 10.5h4.5" />
    <path d="M12 14v2M8.5 21l3.5-5 3.5 5" />
  </Icon>
);

export const AssessIcon = ({ size = 26, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <rect x="8" y="2.5" width="8" height="3.4" rx="1" />
    <path d="M8 2.5H6a2 2 0 00-2 2v15a2 2 0 002 2h12a2 2 0 002-2v-15a2 2 0 00-2-2h-2" />
    <path d="M8.5 11.5l2 2 4-4.5M9 17.5h6" />
  </Icon>
);

export const CloudLabIcon = ({ size = 26, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M18 10.5h-1.26A8 8 0 109 20.5h9a5 5 0 000-10z" />
    <path d="M9.5 14.5l2 2 3.6-4" />
  </Icon>
);

export const HireTrainDeployIcon = ({ size = 26, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M21 12a9 9 0 11-2.9-6.6" />
    <path d="M21 3.5v5h-5" />
    <circle cx="12" cy="12" r="2.6" />
  </Icon>
);

/* ── Social ────────────────────────────────────────────────────────── */

export const InstagramIcon = ({ size = 17, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <rect x="2" y="2" width="20" height="20" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </Icon>
);

export const FacebookIcon = ({ size = 17, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M15 3h-3a4 4 0 00-4 4v3H5v4h3v7h4v-7h3l1-4h-4V7a1 1 0 011-1h3z" />
  </Icon>
);

export const TwitterIcon = ({ size = 17, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M4 4l7 9m0 0l7-9M11 13l-7 7m16-16l-9 9m0 0l-3 0 0-3" />
  </Icon>
);

export const LinkedInIcon = ({ size = 17, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <rect x="2" y="2" width="20" height="20" rx="2" />
    <path d="M7 10v7M7 7v.01M11 17v-4a2 2 0 014 0v4" />
  </Icon>
);

export const YouTubeIcon = ({ size = 17, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <rect x="2" y="5" width="20" height="14" rx="4" />
    <path d="M10 9l5 3-5 3z" />
  </Icon>
);

export const PinterestIcon = ({ size = 17, ...p }: IconProps) => (
  <Icon size={size} {...p}>
    <path d="M9 18s-1-4-1-7a4 4 0 118 0c0 3-3 5-3 5" />
    <path d="M12 11v9" />
  </Icon>
);
