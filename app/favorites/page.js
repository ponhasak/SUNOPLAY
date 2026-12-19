'use client';
import { useStore } from '@/components/Store';
import PageHead from '@/components/PageHead';
import TrackList from '@/components/TrackList';
import { IHeart } from '@/components/Icons';
export default function Favorites() {
  const { favorites, trackMap } = useStore();
  const ids = favorites.filter((id) => trackMap.has(id));
  return (
    <div>
      <PageHead icon={<IHeart size={44} filled />} kicker="Your music" title="Favorites" sub={`${ids.length} liked songs · saved on this device`} ids={ids} />
      <TrackList ids={ids} emptyText="Tap the heart on any song to add it here." />
    </div>
  );
}
