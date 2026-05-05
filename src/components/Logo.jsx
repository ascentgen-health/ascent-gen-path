export default function Logo({ size = 40, withGlow = true, className = '' }) {
  const glow = withGlow ? 'animate-glow-pulse' : '';
  
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${glow} ${className}`}
      style={withGlow ? { filter: 'drop-shadow(0 0 8px rgba(200, 132, 26, 0.4))' } : {}}
    >
      {/* Triangle */}
      <path
        d="M100 20L160 140H40Z"
        stroke="#C8841A"
        strokeWidth="12"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      
      {/* Arrow stem */}
      <path
        d="M100 100V220"
        stroke="#C8841A"
        strokeWidth="10"
        fill="none"
        strokeLinecap="round"
      />
      
      {/* Arrow point */}
      <path
        d="M100 100L85 125M100 100L115 125"
        stroke="#C8841A"
        strokeWidth="10"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      
      {/* Circle */}
      <circle
        cx="100"
        cy="170"
        r="60"
        stroke="#C8841A"
        strokeWidth="10"
        fill="none"
        strokeLinecap="round"
      />
      
      {/* Circle right opening */}
      <path
        d="M155 170L180 170"
        stroke="#C8841A"
        strokeWidth="10"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}