import type { ReactNode } from 'react';

// One small icon set, drawn for this app: a 24 grid, a 1.75 round stroke, no fills.
// Icons are decoration beside a word, so they are hidden from screen readers.
export interface IconProps {
  size?: number;
  className?: string;
}

function Icon({ size = 20, className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

export function IconDashboard(p: IconProps) {
  return <Icon {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Icon>;
}
export function IconSwitches(p: IconProps) {
  return <Icon {...p}><rect x="2.5" y="7" width="19" height="10" rx="5" /><circle cx="16.5" cy="12" r="2.6" /></Icon>;
}
export function IconRelease(p: IconProps) {
  return <Icon {...p}><path d="M21 3.5 3 10.5l7 3 3 7 8-17Z" /><path d="m10 13.5 4.5-4" /></Icon>;
}
export function IconAudit(p: IconProps) {
  return <Icon {...p}><path d="M6 3.5h12v17l-3-1.8-3 1.8-3-1.8-3 1.8v-17Z" /><path d="M9 8.5h6M9 12.5h6" /></Icon>;
}
export function IconSettings(p: IconProps) {
  return <Icon {...p}><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></Icon>;
}
export function IconWarn(p: IconProps) {
  return <Icon {...p}><path d="M12 4 2.8 19.5h18.4L12 4Z" /><path d="M12 10v4.5M12 17.2v.1" /></Icon>;
}
export function IconCheck(p: IconProps) {
  return <Icon {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></Icon>;
}
export function IconX(p: IconProps) {
  return <Icon {...p}><path d="m6.5 6.5 11 11M17.5 6.5l-11 11" /></Icon>;
}
export function IconArrowRight(p: IconProps) {
  return <Icon {...p}><path d="M4.5 12h15M13.5 6l6 6-6 6" /></Icon>;
}
export function IconArrowLeft(p: IconProps) {
  return <Icon {...p}><path d="M19.5 12h-15M10.5 6l-6 6 6 6" /></Icon>;
}
export function IconPlus(p: IconProps) {
  return <Icon {...p}><path d="M12 5v14M5 12h14" /></Icon>;
}
export function IconDownload(p: IconProps) {
  return <Icon {...p}><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14" /></Icon>;
}
export function IconKey(p: IconProps) {
  return <Icon {...p}><circle cx="8" cy="15.5" r="4" /><path d="m11 12.5 8.5-8.5M16 7.5l2.5 2.5M13.5 10l2 2" /></Icon>;
}
export function IconLogout(p: IconProps) {
  return <Icon {...p}><path d="M10 4.5H5.5v15H10M14.5 8l4 4-4 4M18.5 12H9.5" /></Icon>;
}
