'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useStore } from './Store';
import { IMenu, ISearch, IClose, IHeart, IGift } from './Icons';

export default function TopBar({ onMenu }) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const { favorites, trackMap } = useStore();
  const [q, setQ] = useState('');
  useEffect(() => { if (path === '/search') setQ(params.get('q') || ''); }, [path, params]);
  useEffect(() => {
    if (path !== '/search' && !q) return;
    const t = setTimeout(() => {
      if (q.trim()) router.replace(`/search?q=${encodeURIComponent(q.trim())}`);
      else if (path === '/search') router.replace('/search');
    }, 250);
    return () => clearTimeout(t);
  }, [q]); // eslint-disable-line
  const favCount = favorites.filter((id) => trackMap.has(id)).length;
  return (
    <header className="topbar">
      <button className="icon-btn only-mobile" onClick={onMenu} aria-label="Open menu"><IMenu /></button>
      <Link href="/" className="logo only-mobile">SUNOPLAY</Link>
      <form className="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`); }}>
        <ISearch size={17} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search songs, artists, albums" aria-label="Search" />
        {q && <button type="button" className="icon-btn sm" onClick={() => setQ('')} aria-label="Clear"><IClose size={14} /></button>}
      </form>
      <div className="topbar-right">
        <Link href="/search" className="square-btn only-mobile" aria-label="Search"><ISearch size={17} /></Link>
        <Link href="/favorites" className="square-btn badge-btn" aria-label={`Favorites (${favCount})`} title="Favorites">
          <IHeart size={17} />{favCount > 0 && <span className="badge">{favCount > 99 ? '99+' : favCount}</span>}
        </Link>
        <Link href="/donate" className="donate-btn"><IGift size={16} /><span className="hide-sm">Donate</span></Link>
      </div>
    </header>
  );
}
