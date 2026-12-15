export function NoiseOverlay() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-screen w-screen"
      style={{ opacity: 0.08, mixBlendMode: 'multiply' }}
    >
      <filter id="shopcentral-s04-noise">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.9"
          numOctaves="3"
          stitchTiles="stitch"
        />
      </filter>
      <rect width="100%" height="100%" filter="url(#shopcentral-s04-noise)" />
    </svg>
  );
}
