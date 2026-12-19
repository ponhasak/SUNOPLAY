'use client';
import { useParams } from 'next/navigation';
import { coverUrl, useStore, plural } from '@/components/Store';
import PageHead from '@/components/PageHead';
import TrackList from '@/components/TrackList';
export default function Album() {
  const { name } = useParams();
  const n = decodeURIComponent(name);
  const { library, playlistMap } = useStore();
  const tracks = library.tracks.filter((t) => t.album === n);
  const t = tracks.find((x) => x.hasCover) || tracks[0];
  const artists = [...new Set(tracks.map((x) => x.artist).filter(Boolean))];
  return (
    <div>
      <PageHead kicker="Album" title={n} sub={`${artists.length === 1 ? artists[0] : 'Various artists'} · ${plural(tracks.length, 'track')}${t?.year ? ` · ${t.year}` : ''}`}
        cover={t ? coverUrl(t, playlistMap.get(t.playlistId)) : null} seed={n} ids={tracks.map((x) => x.id)} />
      <TrackList ids={tracks.map((x) => x.id)} emptyText="No songs in this album." />
    </div>
  );
}
