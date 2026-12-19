'use client';
import Link from 'next/link';
import { useMemo } from 'react';
import { coverUrl, useStore, plural, t as tx } from './Store';
import { useViews } from './useViews';
import Cover from './Cover';
import { IChevron, IClock, IPause, IPlay } from './Icons';

function MiniRow({ t, sub, list, i }) {
  const { playlistMap, current, playing, playList, toggle, isLater, toggleLater } = useStore();
  const active = current?.id === t.id;
  return (
    <div className={`mini-row ${active ? 'active' : ''}`}>
      <button className="mini-cover" onClick={() => (active ? toggle() : playList(list, i))} aria-label={tx('common.playItem', { name: t.title })}>
        <Cover src={coverUrl(t, playlistMap.get(t.playlistId))} seed={t.playlistId + t.title} size={44} radius={8} />
        <span className="mini-play">{active && playing ? <IPause size={16} /> : <IPlay size={16} />}</span>
      </button>
      <div className="mini-text"><div className="t-title">{t.title}</div><div className="t-sub">{sub}</div></div>
      <button className={`icon-btn ${isLater(t.id) ? 'on' : ''}`} onClick={() => toggleLater(t.id)} aria-label={tx('menu.listenLater')} title={tx('menu.listenLater')}><IClock size={16} /></button>
    </div>
  );
}

// Right column: new releases, your most played, top artists.
export default function RightPanel({ inline = false }) {
  const { playlistMap, library, plays } = useStore();
  const { newest, artistList } = useViews();
  const most = useMemo(() => library.tracks.filter((t) => plays[t.id]).sort((a, b) => plays[b.id] - plays[a.id]), [library.tracks, plays]);
  const nNew = newest.slice(0, 3);
  const nMost = most.slice(0, 3);
  const sub = (t) => `${tx('right.trackSub', { pl: playlistMap.get(t.playlistId)?.name || tx('common.library') })}${t.year ? ` | ${t.year}` : ''}`;
  if (!library.tracks.length) return inline ? null : <aside className="rightpanel"><div className="muted small">{tx('right.empty')}</div></aside>;
  return (
    <aside className={inline ? 'rightpanel-inline' : 'rightpanel'}>
      <section>
        <div className="rp-head"><h4>{tx('right.newReleases')}</h4><Link href="/new">{tx('common.seeAll')}</Link></div>
        {nNew.map((t, i) => <MiniRow key={t.id} t={t} sub={sub(t)} list={nNew.map((x) => x.id)} i={i} />)}
      </section>
      <section>
        <div className="rp-head"><h4>{tx('right.listenMore')}</h4><Link href="/statistics">{tx('common.seeAll')}</Link></div>
        {nMost.length ? nMost.map((t, i) => <MiniRow key={t.id} t={t} sub={sub(t)} list={nMost.map((x) => x.id)} i={i} />)
          : <div className="muted small">{tx('right.listenMoreEmpty')}</div>}
      </section>
      <section>
        <div className="rp-head"><h4>{tx('right.artists')}</h4><Link href="/search?tab=artists">{tx('common.seeAll')}</Link></div>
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
