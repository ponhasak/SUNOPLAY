'use client';
import { useEffect, useRef, useState } from 'react';
import { IMore } from './Icons';
import { t } from '@/lib/i18n';

export default function Menu({ items, label, className = '' }) {
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close); document.addEventListener('touchstart', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('touchstart', close); document.removeEventListener('keydown', esc); };
  }, [open]);
  const toggle = (e) => {
    e.stopPropagation();
    const r = e.currentTarget.getBoundingClientRect();
    setUp(window.innerHeight - r.bottom < 260);
    setOpen((o) => !o);
  };
  return (
    <div className={`menu ${className}`} ref={ref}>
      <button className="icon-btn" aria-label={label || t('common.moreOptions')} onClick={toggle}><IMore size={18} /></button>
      {open && (
        <div className={`menu-pop ${up ? 'up' : ''}`} role="menu">
          {items.filter(Boolean).map((it, i) => (
            <button key={i} role="menuitem" className="menu-item" onClick={(e) => { e.stopPropagation(); setOpen(false); it.onClick(); }}>
              {it.icon}<span>{it.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
