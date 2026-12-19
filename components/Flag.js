// Small waving flag of Cambodia, drawn from public/flag-kh.svg in thin vertical strips.
const STRIPS = 12;

export default function Flag({ width = 34, height = 22, className = '' }) {
  return (
    <span className={`flag ${className}`} style={{ width, height }} role="img" aria-label="Cambodia">
      {Array.from({ length: STRIPS }, (_, i) => (
        <i key={i} style={{
          backgroundSize: `${width}px ${height}px`,
          backgroundPosition: `${-(i * width) / STRIPS}px 0`,
          animationDelay: `${-i * 0.11}s`,
        }} />
      ))}
    </span>
  );
}
