'use client';
import { useEffect, useState } from 'react';
import { INote } from './Icons';

const GRADS = [
  ['#ff7aa8', '#f2558b'], ['#a78bfa', '#6d4cdb'], ['#5eead4', '#0ea5a4'], ['#fdba74', '#f97316'],
  ['#f9a8d4', '#a855f7'], ['#93c5fd', '#4f46e5'], ['#86efac', '#16a34a'], ['#fca5a5', '#e11d48'],
];
export function gradFor(seed = '') {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return GRADS[h % GRADS.length];
}

export default function Cover({ src, seed, size, radius = 8, className = '', style, icon = true }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const [a, b] = gradFor(seed || src || '');
  const st = { width: size, height: size, borderRadius: radius, ...style };
  if (src && !failed) {
    return <img className={`cover ${className}`} src={src} alt="" style={st} loading="lazy" onError={() => setFailed(true)} />;
  }
  return (
    <div className={`cover cover-fallback ${className}`} style={{ ...st, background: `linear-gradient(135deg, ${a}, ${b})` }}>
      {icon && <INote size={typeof size === 'number' ? Math.max(14, size * 0.38) : 28} />}
    </div>
  );
}
