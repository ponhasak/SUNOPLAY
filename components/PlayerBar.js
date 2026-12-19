'use client';
import { useState } from 'react';
import Link from 'next/link';
import { coverUrl, fmtTime, useAudioTime, useStore } from './Store';
import Cover from './Cover';
import { IPlus, IDown, IHeart, INext, IPause, IPlay, IPrev, IQueue, IRepeat, IShuffle, IVolume, IClose } from './Icons';

export function Seek({ className = '' }) {
  const { seek, current } = useStore();
  const { time, duration } = useAudioTime();
  const [drag, setDrag] = useState(null);
  const d = duration || current?.duration || 0;
  const v = drag ?? time;
  const pct = d ? (v / d) * 100 : 0;
  return (
    <div className={`seek ${className}`}>
      <span className="time">{fmtTime(v)}</span>
      <input type="range" min={0} max={d || 1} step={0.1} value={Math.min(v, d || 1)} aria-label="Seek"
        style={{ '--p': `${pct}%` }} disabled={!current}
        onChange={(e) => setDrag(Number(e.target.value))}
        onPointerUp={() => { if (drag != null) { seek(drag); setDrag(null); } }}
        onKeyUp={() => { if (drag != null) { seek(drag); setDrag(null); } }} />
      <span className="time">{fmtTime(d)}</span>
    </div>
  );
}

function Volume() {
  const { volume, setVolume } = useStore();
  const [prev, setPrev] = useState(0.8);
  return (
    <div className="volume">
      <button className="icon-btn" aria-label={volume ? 'Mute' : 'Unmute'} onClick={() => { if (volume) { setPrev(volume); setVolume(0); } else setVolume(prev || 0.8); }}>
        <IVolume size={18} level={volume === 0 ? 0 : volume < 0.5 ? 0.4 : 1} />
      </button>
      <input type="range" min={0} max={1} step={0.01} value={volume} onChange={(e) => setVolume(Number(e.target.value))}
        style={{ '--p': `${volume * 100}%` }} aria-label="Volume" />
    </div>
  );
}

function Queue({ onClose }) {
  const { queue, index, trackMap, playlistMap, jumpTo, removeFromQueue } = useStore();
  return (
    <div className="queue-panel">
      <div className="modal-head"><h3>Queue</h3><button className="icon-btn" onClick={onClose} aria-label="Close queue"><IClose size={18} /></button></div>
      <div className="queue-list">
        {!queue.length && <div className="muted small">Queue is empty. Play a playlist to fill it.</div>}
        {queue.map((id, i) => {
          const t = trackMap.get(id);
          if (!t) return null;
          return (
            <div key={id + i} className={`q-row ${i === index ? 'active' : ''} ${i < index ? 'past' : ''}`}>
              <button className="q-main" onClick={() => jumpTo(i)}>
                <Cover src={coverUrl(t, playlistMap.get(t.playlistId))} seed={t.playlistId + t.title} size={36} radius={6} />
                <div className="mini-text"><div className="t-title">{t.title}</div><div className="t-sub">{t.artist || 'Unknown artist'}</div></div>
              </button>
              {i !== index && <button className="icon-btn sm" onClick={() => removeFromQueue(i)} aria-label="Remove from queue"><IClose size={14} /></button>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Controls({ big }) {
  const { playing, toggle, next, prev, shuffle, setShuffle, repeat, cycleRepeat } = useStore();
  return (
    <div className={`controls ${big ? 'big' : ''}`}>
      {big && <button className={`icon-btn ${shuffle ? 'on' : ''}`} onClick={() => setShuffle(!shuffle)} aria-label="Shuffle"><IShuffle size={20} /></button>}
      <button className="icon-btn" onClick={prev} aria-label="Previous"><IPrev size={big ? 26 : 18} /></button>
      <button className="play-btn" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <IPause size={big ? 30 : 20} /> : <IPlay size={big ? 30 : 20} />}</button>
      <button className="icon-btn" onClick={() => next(false)} aria-label="Next"><INext size={big ? 26 : 18} /></button>
      {big && <button className={`icon-btn ${repeat !== 'off' ? 'on' : ''}`} onClick={cycleRepeat} aria-label={`Repeat ${repeat}`}><IRepeat size={20} one={repeat === 'one'} /></button>}
    </div>
  );
}

export default function PlayerBar() {
  const s = useStore();
  const { current, playing, toggle, next, prev, shuffle, setShuffle, repeat, cycleRepeat, isFav, toggleFav, isLater, toggleLater, playlistMap } = s;
  const [full, setFull] = useState(false);
  const [showQueue, setShowQueue] = useState(false);
  const pl = current && playlistMap.get(current.playlistId);
  const art = current ? coverUrl(current, pl) : null;
  return (
    <>
      <footer className="playerbar">
        <div className="pb-track" onClick={() => current && setFull(true)}>
          <Cover src={art} seed={current ? current.playlistId + current.title : 'idle'} size={44} radius={8} />
          <div className="mini-text">
            <div className="t-title">{current ? current.title : 'Nothing playing'}</div>
            <div className="t-sub">{current ? current.artist || 'Unknown artist' : 'Pick a song to start'}</div>
          </div>
        </div>
        <Controls />
        <div className="pb-actions">
          <button className={`icon-btn heart ${current && isFav(current.id) ? 'on' : ''}`} disabled={!current} onClick={() => current && toggleFav(current.id)} aria-label="Favorite">
            <IHeart size={18} filled={current && isFav(current.id)} />
          </button>
          <button className={`icon-btn hide-sm ${current && isLater(current.id) ? 'on' : ''}`} disabled={!current} onClick={() => current && toggleLater(current.id)} aria-label="Listen later" title="Listen later">
            <IPlus size={18} />
          </button>
        </div>
        <Seek className="pb-seek" />
        <div className="pb-right">
          <Volume />
          <button className={`icon-btn ${shuffle ? 'on' : ''}`} onClick={() => setShuffle(!shuffle)} aria-label="Shuffle" title="Shuffle"><IShuffle size={18} /></button>
          <button className={`icon-btn ${showQueue ? 'on' : ''}`} onClick={() => setShowQueue((v) => !v)} aria-label="Queue" title="Queue"><IQueue size={18} /></button>
          <button className={`icon-btn ${repeat !== 'off' ? 'on' : ''}`} onClick={cycleRepeat} aria-label={`Repeat: ${repeat}`} title={`Repeat: ${repeat}`}><IRepeat size={18} one={repeat === 'one'} /></button>
        </div>
        <MiniProgress />
      </footer>
      {showQueue && <Queue onClose={() => setShowQueue(false)} />}
      {full && current && (
        <div className="nowplaying">
          <div className="np-bg" style={art ? { backgroundImage: `url(${art})` } : undefined} />
          <div className="np-inner">
            <div className="np-top">
              <button className="icon-btn" onClick={() => setFull(false)} aria-label="Close player"><IDown size={26} /></button>
              <div className="np-from"><div className="muted small">Playing from</div>{pl ? <Link href={`/playlists/${pl.id}`} onClick={() => setFull(false)}>{pl.name}</Link> : 'Library'}</div>
              <button className="icon-btn" onClick={() => { setFull(false); setShowQueue(true); }} aria-label="Queue"><IQueue size={22} /></button>
            </div>
            <Cover src={art} seed={current.playlistId + current.title} className="np-cover" radius={16} />
            <div className="np-meta">
              <div className="mini-text">
                <div className="np-title">{current.title}</div>
                <div className="t-sub">{current.artist || 'Unknown artist'}</div>
              </div>
              <button className={`icon-btn heart ${isFav(current.id) ? 'on' : ''}`} onClick={() => toggleFav(current.id)} aria-label="Favorite"><IHeart size={24} filled={isFav(current.id)} /></button>
            </div>
            <Seek className="np-seek" />
            <Controls big />
            <Volume />
          </div>
        </div>
      )}
    </>
  );
}

function MiniProgress() {
  const { time, duration } = useAudioTime();
  return <div className="mini-progress"><i style={{ width: duration ? `${(time / duration) * 100}%` : 0 }} /></div>;
}
