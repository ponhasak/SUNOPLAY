'use client';
import { useMemo } from 'react';
import { coverUrl, useStore, t as tx } from '@/components/Store';
import { formatDate, formatClock } from '@/lib/i18n';
import PageHead from '@/components/PageHead';
import Cover from '@/components/Cover';
import { IHistory, IPlay, ITrash } from '@/components/Icons';

export default function History() {
  const { history, trackMap, playlistMap, playList, clearHistory, lang } = useStore();
  const groups = useMemo(() => {
    const g = new Map();
    for (const h of history) {
      const t = trackMap.get(h.id);
      if (!t) continue;
      const d = new Date(h.at);
      const today = new Date(); const y = new Date(Date.now() - 86400000);
      const key = d.toDateString() === today.toDateString() ? tx('history.today') : d.toDateString() === y.toDateString() ? tx('history.yesterday')
        : formatDate(h.at, true);
      if (!g.has(key)) g.set(key, []);
      g.get(key).push({ ...h, t });
    }
    return [...g.entries()];
  }, [history, trackMap, lang]);
  const ids = [...new Set(history.map((h) => h.id).filter((id) => trackMap.has(id)))];
  return (
    <div>
      <PageHead icon={<IHistory size={44} />} kicker={tx('nav.yourMusic')} title={tx('nav.history')} sub={tx('history.sub', { n: history.length })} ids={ids}>
        {history.length > 0 && <button className="btn ghost" onClick={() => { if (confirm(tx('history.confirm'))) clearHistory(); }}><ITrash size={16} /> {tx('history.clear')}</button>}
      </PageHead>
      {!groups.length && <div className="empty">{tx('history.empty')}</div>}
      {groups.map(([day, items]) => (
        <section key={day} className="hist-group">
          <h4 className="hist-day">{day}</h4>
          {items.map((h, i) => (
            <div key={h.at + '-' + i} className="hist-row" onClick={() => playList([h.id], 0)}>
              <Cover src={coverUrl(h.t, playlistMap.get(h.t.playlistId))} seed={h.t.playlistId + h.t.title} size={40} radius={6} />
              <div className="mini-text"><div className="t-title">{h.t.title}</div><div className="t-sub">{h.t.artist || tx('common.unknownArtist')}</div></div>
              <span className="muted small">{formatClock(h.at)}</span>
              <button className="icon-btn" aria-label={tx('common.play')}><IPlay size={16} /></button>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
