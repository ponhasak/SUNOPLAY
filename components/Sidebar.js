'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore, t, coverUrl } from './Store';
import Cover from './Cover';
import Flag from './Flag';
import { IFeed, IClock, IGift, IHistory, IUser, IAlbum, IInfo, IPlaylist, IStats, IClose, IDisc } from './Icons';

function Item({ href, icon, children, path, onClose }) {
  // "/artists" also stays lit on a single artist page ("/artist/…"); same for albums.
  const active = href === '/' ? path === '/' : path.startsWith(href) || (href.endsWith('s') && path.startsWith(href.slice(0, -1) + '/'));
  return <Link href={href} className={`nav-item ${active ? 'active' : ''}`} onClick={onClose}>{icon}<span>{children}</span></Link>;
}

export default function Sidebar({ open, onClose }) {
  const path = usePathname();
  const { history, trackMap, playlistMap, playList, current } = useStore();
  // Last 5 different songs this visitor played (saved in their browser).
  const recent = [];
  for (const h of history) {
    const tr = trackMap.get(h.id);
    if (tr && !recent.some((x) => x.id === tr.id)) recent.push(tr);
    if (recent.length === 5) break;
  }
  const recentIds = recent.map((x) => x.id);
  const nav = { path, onClose };
  return (
    <>
      <div className={`drawer-bg ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="logo-row">
          <Link href="/" className="logo" onClick={onClose}>SUNOPLAY<Flag /></Link>
          <button className="icon-btn only-mobile" onClick={onClose} aria-label={t('nav.closeMenu')}><IClose /></button>
        </div>
        <nav className="nav">
          <Item {...nav} href="/" icon={<IFeed />}>{t('nav.feed')}</Item>
          <Item {...nav} href="/new" icon={<IDisc />}>{t('nav.newReleases')}</Item>
          <Item {...nav} href="/playlists" icon={<IPlaylist />}>{t('nav.playlists')}</Item>
          <Item {...nav} href="/artists" icon={<IUser />}>{t('nav.artists')}</Item>
          <Item {...nav} href="/albums" icon={<IAlbum />}>{t('nav.albums')}</Item>
        </nav>
        <div className="nav-label">{t('nav.yourMusic')}</div>
        <nav className="nav">
          <Item {...nav} href="/listen-later" icon={<IClock />}>{t('nav.listenLater')}</Item>
          <Item {...nav} href="/history" icon={<IHistory />}>{t('nav.history')}</Item>
          <Item {...nav} href="/statistics" icon={<IStats />}>{t('nav.myStats')}</Item>
        </nav>
        {recent.length > 0 && <>
          <div className="nav-label">{t('nav.recent')}</div>
          <nav className="nav recent-nav">
            {recent.map((tr) => (
              <button key={tr.id} className={`recent-item ${current?.id === tr.id ? 'active' : ''}`}
                onClick={() => { playList(recentIds, recentIds.indexOf(tr.id)); onClose(); }} title={tr.title}>
                <Cover src={coverUrl(tr, playlistMap.get(tr.playlistId))} seed={tr.playlistId + tr.title} size={30} radius={6} />
                <span className="mini-text"><span className="t-title">{tr.title}</span><span className="t-sub">{tr.artist || t('common.unknownArtist')}</span></span>
              </button>
            ))}
          </nav>
        </>}
        <div className="nav-label">{t('nav.more')}</div>
        <nav className="nav">
          <Item {...nav} href="/about" icon={<IInfo />}>{t('nav.about')}</Item>
          <Item {...nav} href="/donate" icon={<IGift />}>{t('nav.donate')}</Item>
        </nav>
      </aside>
    </>
  );
}
