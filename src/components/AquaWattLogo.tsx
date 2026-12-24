interface AquaWattLogoProps {
  className?: string;
  light?: boolean;
}

export function AquaWattLogo({ className = 'w-7 h-7', light = false }: AquaWattLogoProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Clean geometric water droplet fused with solar ray */}
      <path
        d="M18 3.5C18 3.5 7 15.2 7 22.8C7 28.98 11.92 33.5 18 33.5C24.08 33.5 29 28.98 29 22.8C29 15.2 18 3.5 18 3.5Z"
        fill={light ? '#156074' : '#0F4C5C'}
      />
      {/* Solar horizon arc / amber ray inside droplet */}
      <path
        d="M18 11.5L21.8 18.2H17.2L19.4 25.5L13.6 17.2H18.1L18 11.5Z"
        fill="#F59E0B"
      />
      {/* Precision solar crown ring segment */}
      <path
        d="M25.5 7.5L28 5M29 13.5H32.2M10.5 7.5L8 5"
        stroke="#F59E0B"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
