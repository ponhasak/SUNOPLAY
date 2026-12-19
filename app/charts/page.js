'use client';
import { useState } from 'react';
import { useStore } from '@/components/Store';
import { useViews } from '@/components/useViews';
import PageHead from '@/components/PageHead';
import TrackList from '@/components/TrackList';
import { IStats } from '@/components/Icons';

export default function Charts() {
  const { library, charts } = useStore();
  const [range, setRange] = useState('w');
  const views = useViews();
  const ranked = [...library.tracks].filter((t) => charts[t.id]?.[range]).sort((a, b) => charts[b.id][range] - charts[a.id][range]);
  const ids = ranked.slice(0, 50).map((t) => t.id);
  return (
    <div>
      <PageHead icon={<IStats size={44} />} kicker="Charts" title="SUNOPLAY Top Charts" sub="Most played songs by everyone who listens here." ids={ids} />
      <div className="tabs">
        {[['w', 'This week'], ['m', 'This month'], ['t', 'All time']].map(([k, l]) => (
          <button key={k} className={range === k ? 'on' : ''} onClick={() => setRange(k)}>{l}</button>
        ))}
      </div>
      <TrackList ids={ids} emptyText={views.hasCharts ? 'No plays in this period yet.' : 'The charts fill up as people listen. Be the first!'} />
    </div>
  );
}
