// A squad of three helmeted troopers: marks a grunt unit, which has no threat value.
// Drawn in currentColor so it takes the colour of whatever badge it sits in.
const GruntIcon = ({ className = "grunt-icon" }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 32 24"
    aria-hidden="true"
    focusable="false"
  >
    {/* The two behind, smaller and set back */}
    <g opacity="0.7">
      <path d="M7 3.5a4 4 0 0 1 4 4v1H3v-1a4 4 0 0 1 4-4Z" />
      <circle cx="7" cy="10" r="2.6" />
      <path d="M1.5 20c0-3.6 2.5-6.2 5.5-6.2s5.5 2.6 5.5 6.2Z" />
      <path d="M25 3.5a4 4 0 0 1 4 4v1h-8v-1a4 4 0 0 1 4-4Z" />
      <circle cx="25" cy="10" r="2.6" />
      <path d="M19.5 20c0-3.6 2.5-6.2 5.5-6.2s5.5 2.6 5.5 6.2Z" />
    </g>
    {/* The one in front */}
    <path d="M16 1a5 5 0 0 1 5 5v1.2H11V6a5 5 0 0 1 5-5Z" />
    <circle cx="16" cy="9.5" r="3.3" />
    <path d="M9 24c0-4.6 3.1-8 7-8s7 3.4 7 8Z" />
  </svg>
);

export default GruntIcon;
