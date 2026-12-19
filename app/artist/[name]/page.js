'use client';
import { useParams } from 'next/navigation';
import { coverUrl, useStore, plural } from '@/components/Store';
import PageHead from '@/components/PageHead';
import TrackList from '@/components/TrackList';
export default function Artist() {
  const { name } = useParams();
  const n = decodeURIComponent(name);
  const { library, playlistMap, plays } = useStore();
  const tracks = library.tracks.filter((t) => (t.artist || 'Unknown artist') === n);
  const t = tracks.find((x) => x.hasCover) || tracks[0];
  const total = tracks.reduce((a, x) => a + (plays[x.id] || 0), 0);
  return (
    <div>
      <PageHead kicker="Artist" title={n} sub={`${plural(tracks.length, 'track')} · ${total} plays`} cover={t ? coverUrl(t, playlistMap.get(t.playlistId)) : null} seed={n} ids={tracks.map((x) => x.id)} />
      <TrackList ids={tracks.map((x) => x.id)} emptyText="No songs by this artist." />
    </div>
  );
}
