'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useStore, coverUrl, fmtLong, fmtDate, fmtTime, plural } from './Store';
import { useViews } from './useViews';
import RightPanel from './RightPanel';
import Cover from './Cover';
import Welcome from './Welcome';
import Menu from './Menu';
import { Seek } from './PlayerBar';
import { IHeart, IPlay, IPause, IClose, IChevron, IDisc, INote } from './Icons';

// The original dark "Feed" home page, used by the classic skin.
export default function ClassicFeed() {
  const { library, loading, playlistMap, trackMap, current, playing, playList, toggle, isFav, toggleFav, favorites, plays, addToQueue, toggleLater } = useStore();
  const { newest, artistList, albumList } = useViews();
  const [tab, setTab] = useState('playlists');
  const [banner, setBanner] = useState(true);
  useEffect(() => { try { setBanner(localStorage.getItem('sunoplay:banner') !== '0'); } catch {} }, []);
  const closeBanner = () => { setBanner(false); try { localStorage.setItem('sunoplay:banner', '0'); } catch {} };

  const nonEmpty = library.playlists.filter((p) => p.trackIds.length);
  const potd = nonEmpty[nonEmpty.length ? Math.floor(Date.now() / 86400000) % nonEmpty.length : 0];
  const potdDur = useMemo(() => potd ? potd.trackIds.reduce((a, id) => a + (trackMap.get(id)?.duration || 0), 0) : 0, [potd, trackMap]);
  const featured = current || newest[0];
  const fpl = featured && playlistMap.get(featured.playlistId);
  const streams = Object.entries(plays).reduce((a, [id, n]) => a + (trackMap.has(id) ? n : 0), 0);
  const likes = favorites.filter((id) => trackMap.has(id)).length;
  const plDur = (p) => p.trackIds.reduce((a, id) => a + (trackMap.get(id)?.duration || 0), 0);

  if (loading) return <div className="loading"><span className="eq big"><i /><i /><i /></span></div>;
  if (!library.tracks.length) return <><Welcome />{playlistRows()}</>;

  function playlistRows() {
    return library.playlists.slice(0, 6).map((p) => (
      <ListRow key={p.id} href={`/playlists/${p.id}`} cover={coverUrl(null, p)} seed={p.id} title={p.name}
        meta={`${plural(p.trackIds.length, 'track')} | ${fmtTime(plDur(p))}`} date={fmtDate(p.mtime)} onPlay={() => playList(p.trackIds, 0)}
        menu={[{ label: 'Shuffle play', onClick: () => playList(p.trackIds, 0, { shuffle: true }) }]} />
    ));
  }

  return (
    <div className="feed">
      <div className="hero-row">
        {potd && (
          <Link href={`/playlists/${potd.id}`} className="potd card-grad">
            <div className="small muted-2">{plural(potd.trackIds.length, 'track')} | {fmtLong(potdDur)}</div>
            <h3>Playlist of the day</h3>
            <div className="potd-art">
              <Cover src={coverUrl(null, potd)} seed={potd.id} size="100%" radius={12} />
              <button className="potd-play" onClick={(e) => { e.preventDefault(); playList(potd.trackIds, 0); }} aria-label="Play playlist of the day"><IPlay size={20} /></button>
            </div>
            <div className="potd-name">{potd.name}</div>
          </Link>
        )}
        {featured && (
          <div className="feature">
            <div className="feature-bg" style={coverUrl(featured, fpl) ? { backgroundImage: `url(${coverUrl(featured, fpl)})` } : { background: 'linear-gradient(135deg,#ff5a2c,#3a1030 70%)' }} />
            <div className="feature-shade" />
            <div className="feature-top">
              <div>
                <div className="small muted-2">{featured.artist || 'Unknown artist'} | {fpl?.name}{featured.year ? `, ${featured.year}` : ''}</div>
                <h3>{featured.title}</h3>
              </div>
              <div className="row">
                <button className={`icon-btn heart ${isFav(featured.id) ? 'on' : ''}`} onClick={() => toggleFav(featured.id)} aria-label="Favorite"><IHeart filled={isFav(featured.id)} /></button>
                <Menu items={[{ label: 'Add to queue', onClick: () => addToQueue(featured.id) }, { label: 'Listen later', onClick: () => toggleLater(featured.id) }]} />
              </div>
            </div>
            <button className="feature-play" aria-label="Play"
              onClick={() => (current?.id === featured.id ? toggle() : playList(fpl ? fpl.trackIds : [featured.id], fpl ? fpl.trackIds.indexOf(featured.id) : 0))}>
              {current?.id === featured.id && playing ? <IPause size={26} /> : <IPlay size={26} />}
            </button>
            <div className="feature-bottom">
              {current?.id === featured.id ? <Seek className="feature-seek" /> : <div className="small muted-2">Newest in the library · {fmtTime(featured.duration)}</div>}
            </div>
          </div>
        )}
      </div>

      <div className="tabs" role="tablist">
        {[['playlists', 'Playlists'], ['artists', 'Artists'], ['albums', 'Albums'], ['recent', 'Recently added']].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      <div className="tab-body">
        {tab === 'playlists' && playlistRows()}
        {tab === 'artists' && artistList.slice(0, 6).map((a) => {
          const t = a.tracks.find((x) => x.hasCover) || a.tracks[0];
          return <ListRow key={a.name} href={`/artist/${encodeURIComponent(a.name)}`} cover={coverUrl(t, playlistMap.get(t.playlistId))} seed={a.name}
            title={a.name} meta={plural(a.tracks.length, 'track')} date={plural(a.plays, 'play')} onPlay={() => playList(a.tracks.map((x) => x.id), 0)} />;
        })}
        {tab === 'albums' && (albumList.length ? albumList.slice(0, 6).map((a) => {
          const t = a.tracks.find((x) => x.hasCover) || a.tracks[0];
          return <ListRow key={a.name} href={`/album/${encodeURIComponent(a.name)}`} cover={coverUrl(t, playlistMap.get(t.playlistId))} seed={a.name}
            title={a.name} meta={`${plural(a.tracks.length, 'track')} | ${a.artist || 'Various'}`} date={a.year || ''} onPlay={() => playList(a.tracks.map((x) => x.id), 0)} />;
        }) : <div className="empty">No albums yet.</div>)}
        {tab === 'recent' && newest.slice(0, 6).map((t, i) => (
          <ListRow key={t.id} cover={coverUrl(t, playlistMap.get(t.playlistId))} seed={t.playlistId + t.title} title={t.title}
            meta={`${t.artist || 'Unknown artist'} | ${fmtTime(t.duration)}`} date={fmtDate(t.addedAt)} onPlay={() => playList(newest.slice(0, 50).map((x) => x.id), i)} />
        ))}
        <Link className="see-more" href={tab === 'playlists' ? '/playlists' : tab === 'recent' ? '/search?sort=new' : `/search?tab=${tab}`}>See all <IChevron size={16} /></Link>
      </div>

      <div className="bottom-row">
        {banner ? (
          <div className="promo">
            <button className="icon-btn promo-x" onClick={closeBanner} aria-label="Dismiss"><IClose size={16} /></button>
            <div className="promo-text">
              <h3>Check the power<br />of free music</h3>
              <p>Every song here is free to stream, no account needed. If you enjoy the music, a small donation helps keep new songs coming.</p>
              <Link href="/donate" className="btn primary">Support us</Link>
            </div>
            <Drum />
          </div>
        ) : <div className="promo-spacer" />}
        <div className="statsbox">
          <div className="rp-head"><h4>Statistics</h4><Link href="/statistics">Explore</Link></div>
          <div className="stat"><div><div className="lbl">Likes</div><div className="num">{likes}</div></div><IHeart size={18} /></div>
          <div className="stat"><div><div className="lbl">Tracks</div><div className="num">{library.tracks.length}</div></div><INote size={18} /></div>
          <div className="stat"><div><div className="lbl">Streams</div><div className="num">{streams}</div></div><IDisc size={18} /></div>
        </div>
      </div>
      <div className="only-narrow"><RightPanel inline /></div>
    </div>
  );
}

function ListRow({ href, cover, seed, title, meta, date, onPlay, menu }) {
  return (
    <div className="list-row">
      <Cover src={cover} seed={seed} size={34} radius={6} />
      <div className="lr-main">{href ? <Link href={href} className="lr-title">{title}</Link> : <span className="lr-title">{title}</span>}<span className="lr-meta only-mobile-inline">{meta}</span></div>
      <span className="lr-meta hide-sm">{meta}</span>
      <span className="lr-date hide-sm">{date}</span>
      <button className="icon-btn" onClick={onPlay} aria-label={`Play ${title}`}><IPlay size={16} /></button>
      {menu ? <Menu items={menu} /> : <span className="icon-btn ghost-slot" />}
    </div>
  );
}

function Drum() {
  return (
    <svg className="drum" viewBox="0 0 200 170" aria-hidden="true">
      <g fill="#f5e1c0" opacity=".9">
        <path d="M150 18v26a6 6 0 1 1-3-5V22l22-5v22a6 6 0 1 1-3-5V20z" />
        <path d="M30 70v22a5 5 0 1 1-3-4.5V70z" /><path d="M60 140v18a5 5 0 1 1-3-4.5V140z" />
      </g>
      <line x1="40" y1="40" x2="105" y2="88" stroke="#e15a3a" strokeWidth="6" strokeLinecap="round" />
      <line x1="70" y1="28" x2="120" y2="84" stroke="#e15a3a" strokeWidth="6" strokeLinecap="round" />
      <circle cx="40" cy="40" r="6" fill="#f5e1c0" /><circle cx="70" cy="28" r="6" fill="#f5e1c0" />
      <ellipse cx="120" cy="125" rx="62" ry="22" fill="#e15a3a" />
      <rect x="58" y="100" width="124" height="25" fill="#f2ead8" />
      <ellipse cx="120" cy="100" rx="62" ry="22" fill="#fff6e6" stroke="#e15a3a" strokeWidth="6" />
      <g stroke="#e15a3a" strokeWidth="5">{[72, 92, 112, 132, 152, 170].map((x) => <line key={x} x1={x} y1={112} x2={x} y2={140} />)}</g>
    </svg>
  );
}
