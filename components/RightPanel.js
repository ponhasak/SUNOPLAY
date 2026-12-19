'use client';
import Link from 'next/link';
import { useMemo } from 'react';
import { coverUrl, useStore, plural } from './Store';
import { useViews } from './useViews';
import Cover from './Cover';
import { IChevron, IHeart, IPause, IPlay } from './Icons';

function MiniRow({ t, sub, list, i }) {
  const { playlistMap, current, playing, playList, toggle, isFav, toggleFav } = useStore();
  const active = current?.id === t.id;
  return (
    <div className={`mini-row ${active ? 'active' : ''}`}>
      <button className="mini-cover" onClick={() => (active ? toggle() : playList(list, i))} aria-label={`Play ${t.title}`}>
        <Cover src={coverUrl(t, playlistMap.get(t.playlistId))} seed={t.playlistId + t.title} size={44} radius={8} />
        <span className="mini-play">{active && playing ? <IPause size={16} /> : <IPlay size={16} />}</span>
      </button>
      <div className="mini-text"><div className="t-title">{t.title}</div><div className="t-sub">{sub}</div></div>
      <button className={`icon-btn heart ${isFav(t.id) ? 'on' : ''}`} onClick={() => toggleFav(t.id)} aria-label="Favorite"><IHeart size={16} filled={isFav(t.id)} /></button>
    </div>
  );
}

// Classic skin's right column: new releases, your most played, top artists.
export default function RightPanel({ inline = false }) {
  const { playlistMap, library, plays } = useStore();
  const { newest, artistList } = useViews();
  const most = useMemo(() => library.tracks.filter((t) => plays[t.id]).sort((a, b) => plays[b.id] - plays[a.id]), [library.tracks, plays]);
  const nNew = newest.slice(0, 3);
  const nMost = most.slice(0, 3);
  const sub = (t) => `Track | ${playlistMap.get(t.playlistId)?.name || 'Library'}${t.year ? ` | ${t.year}` : ''}`;
  if (!library.tracks.length) return inline ? null : <aside className="rightpanel"><div className="muted small">New releases, your most played songs and top artists will show up here.</div></aside>;
  return (
    <aside className={inline ? 'rightpanel-inline' : 'rightpanel'}>
      <section>
        <div className="rp-head"><h4>New releases</h4><Link href="/search?sort=new">See All</Link></div>
        {nNew.map((t, i) => <MiniRow key={t.id} t={t} sub={sub(t)} list={nNew.map((x) => x.id)} i={i} />)}
      </section>
      <section>
        <div className="rp-head"><h4>Listen more often</h4><Link href="/statistics">See All</Link></div>
        {nMost.length ? nMost.map((t, i) => <MiniRow key={t.id} t={t} sub={sub(t)} list={nMost.map((x) => x.id)} i={i} />)
          : <div className="muted small">Play some songs and your favourites will show up here.</div>}
      </section>
      <section>
        <div className="rp-head"><h4>Favourite artists</h4><Link href="/search?tab=artists">See All</Link></div>
        {artistList.slice(0, 3).map((a, i) => {
          const t = a.tracks.find((x) => x.hasCover) || a.tracks[0];
          return (
            <Link key={a.name} href={`/artist/${encodeURIComponent(a.name)}`} className="artist-row">
              <span className="rank">{i + 1}</span>
              <Cover src={coverUrl(t, playlistMap.get(t.playlistId))} seed={a.name} size={40} radius={8} />
              <div className="mini-text"><div className="t-title">{a.name}</div><div className="t-sub">{plural(a.tracks.length, 'track')}</div></div>
              <IChevron size={18} />
            </Link>
          );
        })}
      </section>
    </aside>
  );
}
