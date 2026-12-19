'use client';
import { useStore } from '@/components/Store';
import PageHead from '@/components/PageHead';
import TrackList from '@/components/TrackList';
import { IClock } from '@/components/Icons';
export default function ListenLater() {
  const { later, trackMap, toggleLater } = useStore();
  const ids = later.filter((id) => trackMap.has(id));
  return (
    <div>
      <PageHead icon={<IClock size={44} />} kicker="Your music" title="Listen Later" sub={`${ids.length} songs saved for later · on this device`} ids={ids} />
      <TrackList ids={ids} onRemove={toggleLater} removeLabel="Remove from Listen Later" emptyText="Use the ⋮ menu on a song and choose “Listen later” to save it here." />
    </div>
  );
}
