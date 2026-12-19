'use client';
import { useParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { coverUrl, fmtLong, useStore, plural, t as tx } from '@/components/Store';
import PageHead from '@/components/PageHead';
import TrackList from '@/components/TrackList';

export default function PlaylistPage() {
  const { id } = useParams();
  const { playlistMap, trackMap, loading, plays } = useStore();
  const [sort, setSort] = useState('file');
  const [filter, setFilter] = useState('');
  const p = playlistMap.get(id);
  const ids = useMemo(() => {
    if (!p) return [];
    let ts = p.trackIds.map((x) => trackMap.get(x)).filter(Boolean);
    const f = filter.trim().toLowerCase();
    if (f) ts = ts.filter((t) => `${t.title} ${t.artist} ${t.album}`.toLowerCase().includes(f));
    const by = {
      file: () => 0,
      title: (a, b) => a.title.localeCompare(b.title),
      artist: (a, b) => (a.artist || '').localeCompare(b.artist || ''),
      added: (a, b) => b.addedAt - a.addedAt,
      plays: (a, b) => (plays[b.id] || 0) - (plays[a.id] || 0),
    }[sort];
    return [...ts].sort(by).map((t) => t.id);
  }, [p, trackMap, sort, filter, plays]);
  if (loading) return null;
  if (!p) return <div className="empty">{tx('playlist.gone')}</div>;
  const dur = p.trackIds.reduce((a, x) => a + (trackMap.get(x)?.duration || 0), 0);
  return (
    <div>
      <PageHead kicker={tx('playlist.kicker')} title={p.name} sub={`${plural(p.trackIds.length, 'track')} · ${fmtLong(dur)}`}
        cover={coverUrl(null, p)} seed={p.id} ids={ids} />
      {p.trackIds.length > 0 && (
        <div className="toolbar">
          <input className="input sm" placeholder={tx('playlist.filter')} value={filter} onChange={(e) => setFilter(e.target.value)} />
          <select className="input sm" value={sort} onChange={(e) => setSort(e.target.value)} aria-label={tx('playlist.sort')}>
            <option value="file">{tx('playlist.sortFile')}</option><option value="title">{tx('playlist.sortTitle')}</option><option value="artist">{tx('playlist.sortArtist')}</option>
            <option value="added">{tx('playlist.sortAdded')}</option><option value="plays">{tx('playlist.sortPlays')}</option>
          </select>
        </div>
      )}
      <TrackList ids={ids} showPlaylist={false} emptyText={filter ? tx('playlist.noMatch') : tx('common.checkBack')} />
    </div>
  );
}
