'use client';
import { useStore, t } from '@/components/Store';
import PageHead from '@/components/PageHead';
import TrackList from '@/components/TrackList';
import { IClock } from '@/components/Icons';

// Saved only in this browser (localStorage). Nothing is sent to the server.
export default function ListenLater() {
  const { later, trackMap, toggleLater } = useStore();
  const ids = later.filter((id) => trackMap.has(id));
  return (
    <div>
      <PageHead icon={<IClock size={44} />} kicker={t('nav.yourMusic')} title={t('nav.listenLater')} sub={t('later.sub', { n: ids.length })} ids={ids} />
      <TrackList ids={ids} onRemove={toggleLater} removeLabel={t('menu.removeLater')} emptyText={t('later.empty')} />
    </div>
  );
}
