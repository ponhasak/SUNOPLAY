'use client';
import { useMemo } from 'react';
import { useStore, t as tx } from './Store';

// Rankings for Explore, Search and Statistics.
// Charts use anonymous play counts from all listeners; until there are plays, newest songs fill in.
export function useViews() {
  const { library, charts, lang } = useStore();
  return useMemo(() => {
    const tracks = library.tracks;
    const c = (id) => charts[id] || { w: 0, m: 0, t: 0 };
    const newest = [...tracks].sort((a, b) => b.addedAt - a.addedAt);
    const rankBy = (key) => {
      const played = tracks.filter((t) => c(t.id)[key] > 0).sort((a, b) => c(b.id)[key] - c(a.id)[key] || c(b.id).t - c(a.id).t);
      const seen = new Set(played.map((t) => t.id));
      return [...played, ...newest.filter((t) => !seen.has(t.id))];
    };
    const weekly = rankBy('w');
    const monthly = rankBy('m');
    const artists = new Map();
    for (const t of tracks) {
      const k = t.artist || tx('common.unknownArtist');
      const a = artists.get(k) || { name: k, tracks: [], plays: 0, month: 0, newest: 0 };
      a.tracks.push(t); a.plays += c(t.id).t; a.month += c(t.id).m; a.newest = Math.max(a.newest, t.addedAt);
      artists.set(k, a);
    }
    const artistList = [...artists.values()].sort((a, b) => b.month - a.month || b.plays - a.plays || b.tracks.length - a.tracks.length || b.newest - a.newest);
    const albums = new Map();
    for (const t of tracks) {
      if (!t.album) continue;
      const a = albums.get(t.album) || { name: t.album, tracks: [], artist: t.artist, year: t.year };
      a.tracks.push(t); albums.set(t.album, a);
    }
    const albumList = [...albums.values()].sort((a, b) => a.name.localeCompare(b.name));
    const hasCharts = tracks.some((t) => c(t.id).t > 0);
    return { newest, weekly, monthly, artistList, albumList, hasCharts, count: c };
  }, [library.tracks, charts, lang]); // eslint-disable-line
}
