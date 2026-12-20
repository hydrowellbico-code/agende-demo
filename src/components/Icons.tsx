type IconProps = { className?: string };

export const ChevronDown = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 12 8" fill="none" aria-hidden="true">
    <path d="m1 1.5 5 5 5-5" stroke="currentColor" strokeWidth="1.2" />
  </svg>
);

export const CartIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M3.5 9.5h17l-1.8 10.2a1 1 0 0 1-1 .8H6.3a1 1 0 0 1-1-.8L3.5 9.5Z"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path d="M8 9.5 12 3.5l4 6" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M4.2 13.5h15.6" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

export const MenuIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 22 16" fill="none" aria-hidden="true">
    <path d="M0 1h22M0 8h22M0 15h22" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const CloseIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="m1 1 14 14M15 1 1 15" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const PlusIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="M6 0v12M0 6h12" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

export const ArrowDown = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 16 18" fill="none" aria-hidden="true">
    <path d="M8 0v16M1 9l7 7 7-7" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

export const InstagramIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="12" cy="12" r="4.3" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="17.6" cy="6.4" r="1.1" fill="currentColor" />
  </svg>
);

export const TiktokIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M16.5 3c.3 2.3 1.8 3.9 4 4.1v2.6c-1.5.1-2.8-.4-4-1.2v6.3c0 3.6-3 5.7-6 5.2-2.6-.4-4.4-2.7-4-5.4.4-2.6 2.8-4.3 5.5-3.9v2.7c-1.4-.4-2.8.4-3 1.7-.2 1.3.8 2.4 2 2.4 1.3 0 2.1-.9 2.1-2.4V3h3.4Z"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);
