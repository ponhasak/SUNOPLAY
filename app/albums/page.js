'use client';
import { useStore, t } from '@/components/Store';
import { useViews } from '@/components/useViews';
import CollectionGrid from '@/components/CollectionGrid';

// Albums come from the "Album" tag inside the song files.
export default function Albums() {
  const { loading } = useStore();
  const { albumList } = useViews();
  if (loading) return null;
  const byPopular = [...albumList].sort((a, b) => b.tracks.length - a.tracks.length);
  return (
    <div>
      <h1>{t('nav.albums')}</h1>
      <p className="muted small">{t('albums.sub')}</p>
      <CollectionGrid items={byPopular} kind="album" emptyText={t('albums.empty')} />
    </div>
  );
}
