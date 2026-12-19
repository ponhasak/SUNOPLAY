'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from './Store';
import { IFeed, IClock, IGift, IHeart, IHistory, IInfo, IPlaylist, IStats, IClose, IDisc } from './Icons';

const DOTS = ['#f2558b', '#8b5cf6', '#22c3a6', '#f5a524', '#3b82f6', '#ef4444', '#a3a3c2'];

function Item({ href, icon, children, path, onClose }) {
  const active = href === '/' ? path === '/' : path.startsWith(href);
  return <Link href={href} className={`nav-item ${active ? 'active' : ''}`} onClick={onClose}>{icon}<span>{children}</span></Link>;
}

export default function Sidebar({ open, onClose }) {
  const path = usePathname();
  const { library } = useStore();
  const nav = { path, onClose };
  return (
    <>
      <div className={`drawer-bg ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="logo-row">
          <Link href="/" className="logo" onClick={onClose}>SUNOPLAY</Link>
          <button className="icon-btn only-mobile" onClick={onClose} aria-label="Close menu"><IClose /></button>
        </div>
        <nav className="nav">
          <Item {...nav} href="/" icon={<IFeed />}>Feed</Item>
          <Item {...nav} href="/charts" icon={<IDisc />}>Top Charts</Item>
          <Item {...nav} href="/playlists" icon={<IPlaylist />}>Playlists</Item>
        </nav>
        <div className="nav-label">Your music</div>
        <nav className="nav">
          <Item {...nav} href="/favorites" icon={<IHeart />}>Favorites</Item>
          <Item {...nav} href="/listen-later" icon={<IClock />}>Listen Later</Item>
          <Item {...nav} href="/history" icon={<IHistory />}>History</Item>
          <Item {...nav} href="/statistics" icon={<IStats />}>My Stats</Item>
        </nav>
        {library.playlists.length > 0 && <>
          <div className="nav-label">Your playlists</div>
          <nav className="nav pl-nav">
            {library.playlists.map((p, i) => (
              <Link key={p.id} href={`/playlists/${p.id}`} onClick={onClose}
                className={`pl-item ${path === `/playlists/${p.id}` ? 'active' : ''}`}>
                <i className="dot" style={{ background: DOTS[i % DOTS.length] }} /><span>{p.name}</span>
              </Link>
            ))}
          </nav>
        </>}
        <div className="nav-label">SUNOPLAY</div>
        <nav className="nav">
          <Item {...nav} href="/about" icon={<IInfo />}>About us</Item>
          <Item {...nav} href="/donate" icon={<IGift />}>Donate</Item>
        </nav>
      </aside>
    </>
  );
}
