export function CreatorKitSymbol({
  className = "h-7 w-7",
  animated = false,
}: {
  className?: string;
  animated?: boolean;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      {/* Architectural viewfinder brackets */}
      <path
        d="M12 21V14C12 12.8954 12.8954 12 14 12H21"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M43 12H50C51.1046 12 52 12.8954 52 14V21"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M52 43V50C52 51.1046 51.1046 52 50 52H43"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 52H14C12.8954 52 12 51.1046 12 50V43"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Orbital C-arc */}
      <path
        d="M41.5 19C38.6 16.75 35.1 15.5 31.25 15.5C22.1 15.5 14.75 22.85 14.75 32C14.75 41.15 22.1 48.5 31.25 48.5C35.1 48.5 38.6 47.25 41.5 45"
        stroke="#82969A"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      {/* Faceted Play / Code Prism */}
      <path d="M27.5 23L43 32L27.5 41V23Z" fill="currentColor" />
      {/* Terracotta Studio Record Tally */}
      <circle
        cx="45.5"
        cy="18.5"
        r="3.2"
        fill="#B65E40"
        className={animated ? "animate-pulse" : undefined}
      />
    </svg>
  );
}
