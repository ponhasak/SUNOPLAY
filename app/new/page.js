'use client';
import { useMemo } from 'react';
import { useStore, t } from '@/components/Store';
import { useViews } from '@/components/useViews';
import PageHead from '@/components/PageHead';
import TrackList from '@/components/TrackList';
import { IDisc } from '@/components/Icons';

// Newest songs first, grouped by when they were added to the music folder.
export default function NewReleases() {
  const { lang } = useStore();
  const { newest } = useViews();
  const groups = useMemo(() => {
    const now = new Date();
    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const day = 86400000;
    const buckets = [
      ['new.today', (ms) => ms >= startToday],
      ['new.week', (ms) => ms >= startToday - 6 * day],
      ['new.month', (ms) => ms >= startToday - 29 * day],
      ['new.earlier', () => true],
    ];
    const out = buckets.map(([key]) => ({ key, ids: [] }));
    for (const tr of newest) {
      const i = buckets.findIndex(([, test]) => test(tr.addedAt));
      out[i].ids.push(tr.id);
    }
    return out.filter((g) => g.ids.length);
  }, [newest, lang]); // eslint-disable-line
  const all = newest.map((x) => x.id);
  return (
    <div>
      <PageHead icon={<IDisc size={44} />} kicker={t('new.kicker')} title={t('nav.newReleases')} sub={t('new.sub')} ids={all} />
      {!all.length && <div className="empty">{t('common.checkBack')}</div>}
      {groups.map((g) => (
        <section key={g.key} className="hist-group">
          <h4 className="hist-day">{t(g.key)}</h4>
          <TrackList ids={g.ids} />
        </section>
      ))}
    </div>
  );
}
