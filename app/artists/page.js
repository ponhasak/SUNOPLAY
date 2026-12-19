'use client';
import { useStore, t } from '@/components/Store';
import { useViews } from '@/components/useViews';
import CollectionGrid from '@/components/CollectionGrid';

export default function Artists() {
  const { loading } = useStore();
  const { artistList } = useViews();
  if (loading) return null;
  return (
    <div>
      <h1>{t('nav.artists')}</h1>
      <p className="muted small">{t('artists.sub')}</p>
      <CollectionGrid items={artistList} kind="artist" emptyText={t('common.checkBack')} />
    </div>
  );
}
