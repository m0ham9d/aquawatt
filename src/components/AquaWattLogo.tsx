interface AquaWattLogoProps {
  className?: string;
  variant?: 'badge' | 'mark';
}

/** Crisp geometric water droplet & solar wave brand mark matching #F97316 badge identity */
export function AquaWattLogo({ className = 'w-8 h-8', variant = 'badge' }: AquaWattLogoProps) {
  if (variant === 'mark') {
    return (
      <svg
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M14 4.2C14 4.2 7.5 11.4 7.5 16.3C7.5 19.95 10.41 22.9 14 22.9C17.59 22.9 20.5 19.95 20.5 16.3C20.5 11.4 14 4.2 14 4.2Z"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M10.4 17.4C11.4 16.3 12.6 16.3 13.7 17.4C14.8 18.5 16.1 18.5 17.4 17.2"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle cx="14" cy="12.1" r="1.4" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="10" fill="#F97316" />
      <path
        d="M18 8.2C18 8.2 11.3 15.6 11.3 20.7C11.3 24.45 14.3 27.5 18 27.5C21.7 27.5 24.7 24.45 24.7 20.7C24.7 15.6 18 8.2 18 8.2Z"
        fill="none"
        stroke="#0B1120"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M14.3 21.8C15.4 20.6 16.7 20.6 17.85 21.8C19 23 20.35 23 21.65 21.65"
        stroke="#0B1120"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="18" cy="16.2" r="1.45" fill="#0B1120" />
    </svg>
  );
}
