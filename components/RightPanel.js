'use client';
import Link from 'next/link';
import { useMemo } from 'react';
import { coverUrl, fmtTime, useStore, t } from './Store';
import { useViews } from './useViews';
import Cover from './Cover';
import AnimatedCover from './AnimatedCover';
import { IClock, IPause, IPlay, IQueue, IUser } from './Icons';

function Row({ tr, onPlay, active, playing }) {
  const { playlistMap } = useStore();
  return (
    <button className={`np-row ${active ? 'active' : ''}`} onClick={onPlay}>
      <span className="mini-cover">
        <Cover src={coverUrl(tr, playlistMap.get(tr.playlistId))} seed={tr.playlistId + tr.title} size={40} radius={8} />
        <span className="mini-play">{active && playing ? <IPause size={14} /> : <IPlay size={14} />}</span>
      </span>
      <span className="mini-text"><span className="t-title">{tr.title}</span><span className="t-sub">{tr.artist || t('common.unknownArtist')}</span></span>
      <span className="np-row-dur">{tr.duration ? fmtTime(tr.duration) : ''}</span>
    </button>
  );
}

// Right column: details of the song that is playing, what's next, and more by the same artist.
export default function RightPanel() {
  const { library, playlistMap, current, playing, toggle, playList, queue, index, jumpTo, trackMap, isLater, toggleLater, addToQueue } = useStore();
  const { newest } = useViews();
  const song = current || newest[0];
  const upNext = useMemo(() => (current ? queue.slice(index + 1, index + 6).map((id, k) => ({ tr: trackMap.get(id), pos: index + 1 + k })).filter((x) => x.tr) : []), [current, queue, index, trackMap]);
  const moreBy = useMemo(() => {
    if (!song) return [];
    const same = library.tracks.filter((x) => x.id !== song.id && (x.artist || '') === (song.artist || ''));
    return same.slice(0, 4);
  }, [song, library.tracks]);
  if (!song) return <aside className="rightpanel"><div className="muted small">{t('welcome.text')}</div></aside>;

  const pl = playlistMap.get(song.playlistId);
  const art = coverUrl(song, pl);
  const isCurrent = current?.id === song.id;
  const artistName = song.artist || t('common.unknownArtist');
  const details = [
    song.album && [t('right.album'), <Link key="a" href={`/album/${encodeURIComponent(song.album)}`}>{song.album}</Link>],
    pl && [t('right.playlist'), <Link key="p" href={`/playlists/${pl.id}`}>{pl.name}</Link>],
    song.year && [t('right.year'), song.year],
    song.genre && [t('right.genre'), song.genre],
    song.duration ? [t('right.length'), fmtTime(song.duration)] : null,
  ].filter(Boolean);

  return (
    <aside className="rightpanel np-panel">
      <div className="np-label">
        {isCurrent ? <>{playing && <span className="eq"><i /><i /><i /></span>}{playing ? t('right.nowPlaying') : t('right.paused')}</> : t('right.startTitle')}
      </div>

      <div className="np-card">
        <div className="np-art">
          {art && <div className="np-glow" style={{ backgroundImage: `url(${art})` }} />}
          <AnimatedCover src={art} seed={song.playlistId + song.title} playing={isCurrent && playing} radius={14} />
          <button className="np-art-play" onClick={() => (isCurrent ? toggle() : playList(pl ? pl.trackIds : [song.id], pl ? pl.trackIds.indexOf(song.id) : 0))}
            aria-label={isCurrent && playing ? t('common.pause') : t('common.play')}>
            {isCurrent && playing ? <IPause size={22} /> : <IPlay size={22} />}
          </button>
        </div>
        <h3 className="np-song">{song.title}</h3>
        <div className="np-by">{t('right.by')} <Link href={`/artist/${encodeURIComponent(artistName)}`}>{artistName}</Link></div>
        {!isCurrent && <div className="muted small">{t('right.startSub')}</div>}
        {details.length > 0 && (
          <dl className="np-details">
            {details.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        )}
        <div className="np-actions">
          <button className={`btn ghost sm ${isLater(song.id) ? 'on' : ''}`} onClick={() => toggleLater(song.id)}>
            <IClock size={15} /> {isLater(song.id) ? t('menu.removeLater') : t('menu.listenLater')}
          </button>
          {isCurrent
            ? <Link className="btn ghost sm" href={`/artist/${encodeURIComponent(artistName)}`}><IUser size={15} /> {t('menu.goArtist')}</Link>
            : <button className="btn ghost sm" onClick={() => addToQueue(song.id)}><IQueue size={15} /> {t('menu.addQueue')}</button>}
        </div>
      </div>

      {current && (
        <section>
          <div className="rp-head"><h4>{t('right.upNext')}</h4></div>
          {upNext.length
            ? upNext.map(({ tr, pos }) => <Row key={tr.id + pos} tr={tr} onPlay={() => jumpTo(pos)} />)
            : <div className="muted small">{t('right.queueEnd')}</div>}
        </section>
      )}

      {moreBy.length > 0 && (
        <section>
          <div className="rp-head"><h4>{t('right.moreBy', { name: artistName })}</h4><Link href={`/artist/${encodeURIComponent(artistName)}`}>{t('common.seeAll')}</Link></div>
          {moreBy.map((tr) => (
            <Row key={tr.id} tr={tr} active={current?.id === tr.id} playing={playing}
              onPlay={() => (current?.id === tr.id ? toggle() : playList([song.id, ...moreBy.map((x) => x.id)].filter((v, i, a) => a.indexOf(v) === i), 1 + moreBy.indexOf(tr)))} />
          ))}
        </section>
      )}
    </aside>
  );
}
