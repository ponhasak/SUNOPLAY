'use client';
import Cover from './Cover';
import { IPlay, IShuffle } from './Icons';
import { useStore, t } from './Store';

export default function PageHead({ kicker, title, sub, cover, seed, ids = [], children, icon }) {
  const { playList } = useStore();
  return (
    <div className="page-head">
      {(cover !== undefined || seed) && <Cover src={cover} seed={seed || title} className="ph-cover" radius={14} />}
      {icon && <div className="ph-icon">{icon}</div>}
      <div className="ph-text">
        {kicker && <div className="kicker">{kicker}</div>}
        <h1>{title}</h1>
        {sub && <div className="muted small">{sub}</div>}
        <div className="row gap wrap ph-actions">
          {ids.length > 0 && <>
            <button className="btn primary" onClick={() => playList(ids, 0)}><IPlay size={16} /> {t('common.play')}</button>
            <button className="btn ghost" onClick={() => playList(ids, 0, { shuffle: true })}><IShuffle size={16} /> {t('common.shuffle')}</button>
          </>}
          {children}
        </div>
      </div>
    </div>
  );
}
