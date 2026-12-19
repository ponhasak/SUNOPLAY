'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useStore, t } from './Store';
import { IMenu, ISearch, IClose, IGift } from './Icons';
import Flag from './Flag';

export default function TopBar({ onMenu }) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const { lang, setLang } = useStore();
  const [q, setQ] = useState('');
  useEffect(() => { if (path === '/search') setQ(params.get('q') || ''); }, [path, params]);
  useEffect(() => {
    if (path !== '/search' && !q) return;
    const tm = setTimeout(() => {
      if (q.trim()) router.replace(`/search?q=${encodeURIComponent(q.trim())}`);
      else if (path === '/search') router.replace('/search');
    }, 250);
    return () => clearTimeout(tm);
  }, [q]); // eslint-disable-line
  return (
    <header className="topbar">
      <button className="icon-btn only-mobile" onClick={onMenu} aria-label={t('nav.openMenu')}><IMenu /></button>
      <Link href="/" className="logo only-mobile">SUNOPLAY<Flag width={26} height={17} /></Link>
      <form className="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`); }}>
        <ISearch size={17} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search.placeholder')} aria-label={t('search.label')} />
        {q && <button type="button" className="icon-btn sm" onClick={() => setQ('')} aria-label={t('search.clear')}><IClose size={14} /></button>}
      </form>
      <div className="topbar-right">
        <Link href="/search" className="square-btn only-mobile" aria-label={t('search.label')}><ISearch size={17} /></Link>
        <div className="lang-switch" role="group" aria-label="Language / ភាសា">
          <button className={lang === 'km' ? 'on' : ''} onClick={() => setLang('km')} aria-pressed={lang === 'km'}>ខ្មែរ</button>
          <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')} aria-pressed={lang === 'en'}>EN</button>
        </div>
        <Link href="/donate" className="donate-btn"><IGift size={16} /><span className="hide-sm">{t('nav.donate')}</span></Link>
      </div>
    </header>
  );
}
