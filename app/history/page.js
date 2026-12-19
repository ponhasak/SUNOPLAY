'use client';
import { useMemo } from 'react';
import { coverUrl, useStore } from '@/components/Store';
import PageHead from '@/components/PageHead';
import Cover from '@/components/Cover';
import { IHistory, IPlay, ITrash } from '@/components/Icons';

export default function History() {
  const { history, trackMap, playlistMap, playList, clearHistory } = useStore();
  const groups = useMemo(() => {
    const g = new Map();
    for (const h of history) {
      const t = trackMap.get(h.id);
      if (!t) continue;
      const d = new Date(h.at);
      const today = new Date(); const y = new Date(Date.now() - 86400000);
      const key = d.toDateString() === today.toDateString() ? 'Today' : d.toDateString() === y.toDateString() ? 'Yesterday'
        : d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      if (!g.has(key)) g.set(key, []);
      g.get(key).push({ ...h, t });
    }
    return [...g.entries()];
  }, [history, trackMap]);
  const ids = [...new Set(history.map((h) => h.id).filter((id) => trackMap.has(id)))];
  return (
    <div>
      <PageHead icon={<IHistory size={44} />} kicker="Your music" title="History" sub={`${history.length} plays recorded on this device`} ids={ids}>
        {history.length > 0 && <button className="btn ghost" onClick={() => { if (confirm('Clear your listening history?')) clearHistory(); }}><ITrash size={16} /> Clear</button>}
      </PageHead>
      {!groups.length && <div className="empty">Songs you play will show up here.</div>}
      {groups.map(([day, items]) => (
        <section key={day} className="hist-group">
          <h4 className="hist-day">{day}</h4>
          {items.map((h, i) => (
            <div key={h.at + '-' + i} className="hist-row" onClick={() => playList([h.id], 0)}>
              <Cover src={coverUrl(h.t, playlistMap.get(h.t.playlistId))} seed={h.t.playlistId + h.t.title} size={40} radius={6} />
              <div className="mini-text"><div className="t-title">{h.t.title}</div><div className="t-sub">{h.t.artist || 'Unknown artist'}</div></div>
              <span className="muted small">{new Date(h.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              <button className="icon-btn" aria-label="Play"><IPlay size={16} /></button>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
