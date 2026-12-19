'use client';
import { useParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { coverUrl, fmtLong, useStore, plural } from '@/components/Store';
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
  if (!p) return <div className="empty">This playlist isn’t available anymore.</div>;
  const dur = p.trackIds.reduce((a, x) => a + (trackMap.get(x)?.duration || 0), 0);
  return (
    <div>
      <PageHead kicker="Playlist" title={p.name} sub={`${plural(p.trackIds.length, 'track')} · ${fmtLong(dur)}`}
        cover={coverUrl(null, p)} seed={p.id} ids={ids} />
      {p.trackIds.length > 0 && (
        <div className="toolbar">
          <input className="input sm" placeholder="Filter in playlist" value={filter} onChange={(e) => setFilter(e.target.value)} />
          <select className="input sm" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
            <option value="file">File order</option><option value="title">Title</option><option value="artist">Artist</option>
            <option value="added">Recently added</option><option value="plays">Most played</option>
          </select>
        </div>
      )}
      <TrackList ids={ids} showPlaylist={false} emptyText={filter ? 'No songs match your filter.' : 'No songs here yet. Check back soon.'} />
    </div>
  );
}
