'use client';
import { useRouter } from 'next/navigation';
import { coverUrl, fmtTime, isNew, useStore, t } from './Store';
import Cover from './Cover';
import Menu from './Menu';
import { IClock, IFolder, IPause, IPlay, IQueue, IUser, INext, IDisc, ITrash } from './Icons';

export default function TrackList({ ids, showPlaylist = true, numbered = true, onRemove, removeLabel, emptyText }) {
  const { trackMap, playlistMap, current, playing, playList, toggle, isLater, toggleLater, addToQueue } = useStore();
  const router = useRouter();
  const tracks = ids.map((id) => trackMap.get(id)).filter(Boolean);
  if (!tracks.length) return <div className="empty">{emptyText || t('common.noSongsYet')}</div>;
  const playIds = tracks.map((x) => x.id);
  return (
    <div className="tracklist" role="list">
      {tracks.map((tr, i) => {
        const pl = playlistMap.get(tr.playlistId);
        const active = current?.id === tr.id;
        const onPlay = () => (active ? toggle() : playList(playIds, i));
        return (
          <div key={tr.id + i} role="listitem" className={`trow ${active ? 'active' : ''}`} onDoubleClick={onPlay}>
            <button className="trow-num" onClick={onPlay} aria-label={active && playing ? t('common.pause') : t('common.play')}>
              {numbered && <span className="n">{active && playing ? <span className="eq"><i /><i /><i /></span> : i + 1}</span>}
              <span className="p">{active && playing ? <IPause size={16} /> : <IPlay size={16} />}</span>
            </button>
            <div className="trow-main" onClick={onPlay}>
              <Cover src={coverUrl(tr, pl)} seed={tr.playlistId + tr.title} size={40} radius={6} />
              <div className="trow-text">
                <div className="t-title">{tr.title}{isNew(tr) && <span className="new-badge">{t('common.new')}</span>}</div>
                <div className="t-sub">
                  <span className="link" onClick={(e) => { e.stopPropagation(); if (tr.artist) router.push(`/artist/${encodeURIComponent(tr.artist)}`); }}>{tr.artist || t('common.unknownArtist')}</span>
                </div>
              </div>
            </div>
            <div className="trow-album hide-sm">
              {showPlaylist && pl ? <span className="link" onClick={() => router.push(`/playlists/${pl.id}`)}>{pl.name}</span>
                : tr.album ? <span className="link" onClick={() => router.push(`/album/${encodeURIComponent(tr.album)}`)}>{tr.album}</span> : <span className="muted">—</span>}
            </div>
            <button className={`icon-btn ${isLater(tr.id) ? 'on' : ''}`} aria-label={t('menu.listenLater')} title={isLater(tr.id) ? t('menu.removeLater') : t('menu.listenLater')} onClick={() => toggleLater(tr.id)}><IClock size={17} /></button>
            <div className="trow-dur">{tr.duration ? fmtTime(tr.duration) : '–:––'}</div>
            <Menu items={[
              { label: t('menu.playNext'), icon: <INext size={16} />, onClick: () => addToQueue(tr.id, true) },
              { label: t('menu.addQueue'), icon: <IQueue size={16} />, onClick: () => addToQueue(tr.id) },
              { label: isLater(tr.id) ? t('menu.removeLater') : t('menu.listenLater'), icon: <IClock size={16} />, onClick: () => toggleLater(tr.id) },
              tr.artist && { label: t('menu.goArtist'), icon: <IUser size={16} />, onClick: () => router.push(`/artist/${encodeURIComponent(tr.artist)}`) },
              tr.album && { label: t('menu.goAlbum'), icon: <IDisc size={16} />, onClick: () => router.push(`/album/${encodeURIComponent(tr.album)}`) },
              pl && { label: t('menu.openPlaylist', { name: pl.name }), icon: <IFolder size={16} />, onClick: () => router.push(`/playlists/${pl.id}`) },
              onRemove && { label: removeLabel || t('menu.remove'), icon: <ITrash size={16} />, onClick: () => onRemove(tr.id) },
            ]} />
          </div>
        );
      })}
    </div>
  );
}
