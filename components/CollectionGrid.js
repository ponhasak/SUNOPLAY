'use client';
import Link from 'next/link';
import { useState } from 'react';
import { coverUrl, useStore, plural, t } from './Store';
import Cover from './Cover';
import { IPlay } from './Icons';

// Grid of artists or albums with a sort switch and a play button on each tile.
export default function CollectionGrid({ items, kind, emptyText }) {
  const { playlistMap, playList } = useStore();
  const [sort, setSort] = useState('popular');
  const sorted = sort === 'az' ? [...items].sort((a, b) => a.name.localeCompare(b.name)) : items;
  if (!items.length) return <div className="empty">{emptyText}</div>;
  return (
    <>
      <div className="tabs">
        <button className={sort === 'popular' ? 'on' : ''} onClick={() => setSort('popular')}>{t('collection.popular')}</button>
        <button className={sort === 'az' ? 'on' : ''} onClick={() => setSort('az')}>{t('collection.az')}</button>
      </div>
      <div className="grid">
        {sorted.map((a) => {
          const tr = a.tracks.find((x) => x.hasCover) || a.tracks[0];
          const href = `/${kind}/${encodeURIComponent(a.name)}`;
          return (
            <Link key={a.name} href={href} className="tile">
              <div className={`tile-art ${kind === 'artist' ? 'round' : ''}`}>
                <Cover src={coverUrl(tr, playlistMap.get(tr.playlistId))} seed={a.name} size="100%" radius={kind === 'artist' ? 999 : 12} />
                <button className="tile-play" aria-label={t('common.playItem', { name: a.name })}
                  onClick={(e) => { e.preventDefault(); playList(a.tracks.map((x) => x.id), 0); }}><IPlay size={20} /></button>
              </div>
              <div className="tile-title">{a.name}</div>
              <div className="t-sub">{kind === 'album' && a.artist ? `${a.artist} · ` : ''}{plural(a.tracks.length, 'track')}</div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
