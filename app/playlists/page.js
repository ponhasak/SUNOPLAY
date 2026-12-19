'use client';
import Link from 'next/link';
import { coverUrl, fmtTime, useStore, plural } from '@/components/Store';
import Cover from '@/components/Cover';
import Welcome from '@/components/Welcome';
import { IPlay } from '@/components/Icons';

export default function Playlists() {
  const { library, trackMap, playList, loading } = useStore();
  if (loading) return null;
  return (
    <div>
      <h1>Playlists</h1>
      <p className="muted small">Pick a mood and press play.</p>
      {!library.playlists.length && <Welcome />}
      <div className="grid">
        {library.playlists.map((p) => {
          const dur = p.trackIds.reduce((a, id) => a + (trackMap.get(id)?.duration || 0), 0);
          return (
            <Link key={p.id} href={`/playlists/${p.id}`} className="tile">
              <div className="tile-art">
                <Cover src={coverUrl(null, p)} seed={p.id} size="100%" radius={14} />
                <button className="tile-play" aria-label={`Play ${p.name}`} onClick={(e) => { e.preventDefault(); playList(p.trackIds, 0); }}><IPlay size={20} /></button>
              </div>
              <div className="tile-title">{p.name}</div>
              <div className="t-sub">{plural(p.trackIds.length, 'track')}{dur ? ` · ${fmtTime(dur)}` : ''}</div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
