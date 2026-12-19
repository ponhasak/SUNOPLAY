'use client';
import Link from 'next/link';
import { useMemo } from 'react';
import { coverUrl, fmtLong, useStore, t as tx } from '@/components/Store';
import Cover from '@/components/Cover';
import TrackList from '@/components/TrackList';
import { formatDate } from '@/lib/i18n';

// Personal stats. Everything comes from this browser's own storage.
export default function MyStats() {
  const { library, plays, history, later, listenSec, trackMap, playlistMap } = useStore();
  const most = useMemo(() => library.tracks.filter((t) => plays[t.id]).sort((a, b) => plays[b.id] - plays[a.id]), [library.tracks, plays]);
  const totalPlays = most.reduce((a, t) => a + plays[t.id], 0);
  const days = useMemo(() => {
    const out = [];
    for (let i = 13; i >= 0; i--) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i); out.push({ d, n: 0 }); }
    for (const h of history) {
      const d = new Date(h.at); d.setHours(0, 0, 0, 0);
      const slot = out.find((x) => x.d.getTime() === d.getTime());
      if (slot) slot.n++;
    }
    return out;
  }, [history]);
  const maxDay = Math.max(1, ...days.map((d) => d.n));
  const topArtists = useMemo(() => {
    const m = new Map();
    for (const t of most) { const k = t.artist || tx('common.unknownArtist'); const a = m.get(k) || { name: k, plays: 0, t }; a.plays += plays[t.id]; m.set(k, a); }
    return [...m.values()].sort((a, b) => b.plays - a.plays).slice(0, 6);
  }, [most, plays]);
  const maxA = Math.max(1, ...topArtists.map((a) => a.plays));

  return (
    <div className="stats-page">
      <h1>{tx('stats.title')}</h1>
      <p className="muted small">{tx('stats.sub')}</p>
      <div className="kpis">
        <Kpi label={tx('stats.played')} value={totalPlays} />
        <Kpi label={tx('stats.time')} value={fmtLong(listenSec)} />
        <Kpi label={tx('stats.later')} value={later.filter((id) => trackMap.has(id)).length} />
        <Kpi label={tx('stats.history')} value={history.length} />
      </div>
      <div className="stats-grid">
        <div className="card">
          <h4>{tx('stats.chart')}</h4>
          <div className="bars" role="img" aria-label={tx('stats.chartLabel')}>
            {days.map((d) => (
              <div key={d.d.getTime()} className="bar-col" title={`${formatDate(d.d.getTime())}: ${d.n}`}>
                <span className="bar-n">{d.n || ''}</span>
                <div className="bar" style={{ height: `${(d.n / maxDay) * 100}%` }} />
                <span className="bar-l">{d.d.getDate()}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h4>{tx('stats.topArtists')}</h4>
          {!topArtists.length && <div className="muted small">{tx('stats.noArtists')}</div>}
          {topArtists.map((a) => (
            <Link key={a.name} href={`/artist/${encodeURIComponent(a.name)}`} className="hbar-row">
              <Cover src={coverUrl(a.t, playlistMap.get(a.t.playlistId))} seed={a.name} size={32} radius={8} />
              <div className="hbar-main"><div className="hbar-top"><span>{a.name}</span><span className="muted">{a.plays}</span></div>
                <div className="hbar"><i style={{ width: `${(a.plays / maxA) * 100}%` }} /></div></div>
            </Link>
          ))}
        </div>
      </div>
      <h3 className="mt">{tx('stats.mostPlayed')}</h3>
      <TrackList ids={most.slice(0, 20).map((t) => t.id)} emptyText={tx('stats.mostEmpty')} />
    </div>
  );
}
function Kpi({ label, value }) {
  return <div className="kpi"><div className="lbl">{label}</div><div className="num">{value}</div></div>;
}
