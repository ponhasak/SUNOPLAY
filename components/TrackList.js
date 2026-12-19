'use client';
import { useRouter } from 'next/navigation';
import { coverUrl, fmtTime, useStore } from './Store';
import Cover from './Cover';
import Menu from './Menu';
import { IClock, IFolder, IHeart, IPause, IPlay, IQueue, IUser, INext, IDisc, ITrash } from './Icons';

export default function TrackList({ ids, showPlaylist = true, numbered = true, onRemove, removeLabel, emptyText = 'No songs here yet.' }) {
  const { trackMap, playlistMap, current, playing, playList, toggle, isFav, toggleFav, isLater, toggleLater, addToQueue } = useStore();
  const router = useRouter();
  const tracks = ids.map((id) => trackMap.get(id)).filter(Boolean);
  if (!tracks.length) return <div className="empty">{emptyText}</div>;
  const playIds = tracks.map((t) => t.id);
  return (
    <div className="tracklist" role="list">
      {tracks.map((t, i) => {
        const pl = playlistMap.get(t.playlistId);
        const active = current?.id === t.id;
        const onPlay = () => (active ? toggle() : playList(playIds, i));
        return (
          <div key={t.id + i} role="listitem" className={`trow ${active ? 'active' : ''}`} onDoubleClick={onPlay}>
            <button className="trow-num" onClick={onPlay} aria-label={active && playing ? 'Pause' : 'Play'}>
              {numbered && <span className="n">{active && playing ? <span className="eq"><i /><i /><i /></span> : i + 1}</span>}
              <span className="p">{active && playing ? <IPause size={16} /> : <IPlay size={16} />}</span>
            </button>
            <div className="trow-main" onClick={onPlay}>
              <Cover src={coverUrl(t, pl)} seed={t.playlistId + t.title} size={40} radius={6} />
              <div className="trow-text">
                <div className="t-title">{t.title}</div>
                <div className="t-sub">
                  <span className="link" onClick={(e) => { e.stopPropagation(); if (t.artist) router.push(`/artist/${encodeURIComponent(t.artist)}`); }}>{t.artist || 'Unknown artist'}</span>
                </div>
              </div>
            </div>
            <div className="trow-album hide-sm">
              {showPlaylist && pl ? <span className="link" onClick={() => router.push(`/playlists/${pl.id}`)}>{pl.name}</span>
                : t.album ? <span className="link" onClick={() => router.push(`/album/${encodeURIComponent(t.album)}`)}>{t.album}</span> : <span className="muted">—</span>}
            </div>
            <button className={`icon-btn heart ${isFav(t.id) ? 'on' : ''}`} aria-label="Favorite" onClick={() => toggleFav(t.id)}><IHeart size={17} filled={isFav(t.id)} /></button>
            <div className="trow-dur">{t.duration ? fmtTime(t.duration) : '–:––'}</div>
            <Menu items={[
              { label: 'Play next', icon: <INext size={16} />, onClick: () => addToQueue(t.id, true) },
              { label: 'Add to queue', icon: <IQueue size={16} />, onClick: () => addToQueue(t.id) },
              { label: isLater(t.id) ? 'Remove from Listen Later' : 'Listen later', icon: <IClock size={16} />, onClick: () => toggleLater(t.id) },
              t.artist && { label: 'Go to artist', icon: <IUser size={16} />, onClick: () => router.push(`/artist/${encodeURIComponent(t.artist)}`) },
              t.album && { label: 'Go to album', icon: <IDisc size={16} />, onClick: () => router.push(`/album/${encodeURIComponent(t.album)}`) },
              pl && { label: `Open playlist “${pl.name}”`, icon: <IFolder size={16} />, onClick: () => router.push(`/playlists/${pl.id}`) },
              onRemove && { label: removeLabel || 'Remove', icon: <ITrash size={16} />, onClick: () => onRemove(t.id) },
            ]} />
          </div>
        );
      })}
    </div>
  );
}
