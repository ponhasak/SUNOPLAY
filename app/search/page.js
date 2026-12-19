'use client';
import Link from 'next/link';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { coverUrl, useStore, plural, t as tx } from '@/components/Store';
import { useViews } from '@/components/useViews';
import TrackList from '@/components/TrackList';
import Cover from '@/components/Cover';
import { ISearch } from '@/components/Icons';

function SearchInner() {
  const params = useSearchParams();
  const q = (params.get('q') || '').trim().toLowerCase();
  const sortNew = params.get('sort') === 'new';
  const [tab, setTab] = useState(params.get('tab') || 'songs');
  useEffect(() => { if (params.get('tab')) setTab(params.get('tab')); }, [params]);
  const { library, playlistMap } = useStore();
  const { newest, artistList, albumList } = useViews();
  const [local, setLocal] = useState('');
  const term = q || local.trim().toLowerCase();
  const match = (s) => !term || (s || '').toLowerCase().includes(term);
  const songs = useMemo(() => (sortNew ? newest : library.tracks).filter((t) => match(t.title) || match(t.artist) || match(t.album) || match(t.file)), [term, sortNew, newest, library.tracks]); // eslint-disable-line
  const artists = artistList.filter((a) => match(a.name));
  const albums = albumList.filter((a) => match(a.name) || match(a.artist));
  const playlists = library.playlists.filter((p) => match(p.name));
  const tabs = [['songs', tx('search.songs'), songs.length], ['artists', tx('feed.tabArtists'), artists.length], ['albums', tx('feed.tabAlbums'), albums.length], ['playlists', tx('feed.tabPlaylists'), playlists.length]];
  return (
    <div>
      <h1>{q ? tx('search.resultsFor', { q: params.get('q') }) : sortNew ? tx('feed.tabRecent') : tx('search.browse')}</h1>
      {!q && (
        <div className="search mobile-search-box">
          <ISearch size={18} /><input autoFocus={!sortNew} value={local} onChange={(e) => setLocal(e.target.value)} placeholder={tx('search.placeholder')} />
        </div>
      )}
      <div className="tabs">
        {tabs.map(([k, l, n]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l} <span className="muted">{n}</span></button>)}
      </div>
      {tab === 'songs' && <TrackList ids={songs.slice(0, 300).map((t) => t.id)} emptyText={tx('search.noSongs')} />}
      {tab !== 'songs' && (
        <div className="grid">
          {tab === 'artists' && artists.map((a) => { const t = a.tracks.find((x) => x.hasCover) || a.tracks[0]; return (
            <Link key={a.name} href={`/artist/${encodeURIComponent(a.name)}`} className="tile"><div className="tile-art round"><Cover src={coverUrl(t, playlistMap.get(t.playlistId))} seed={a.name} size="100%" radius={999} /></div>
              <div className="tile-title">{a.name}</div><div className="t-sub">{plural(a.tracks.length, 'track')}</div></Link>); })}
          {tab === 'albums' && albums.map((a) => { const t = a.tracks.find((x) => x.hasCover) || a.tracks[0]; return (
            <Link key={a.name} href={`/album/${encodeURIComponent(a.name)}`} className="tile"><div className="tile-art"><Cover src={coverUrl(t, playlistMap.get(t.playlistId))} seed={a.name} size="100%" radius={12} /></div>
              <div className="tile-title">{a.name}</div><div className="t-sub">{a.artist || tx('common.variousArtists')}</div></Link>); })}
          {tab === 'playlists' && playlists.map((p) => (
            <Link key={p.id} href={`/playlists/${p.id}`} className="tile"><div className="tile-art"><Cover src={coverUrl(null, p)} seed={p.id} size="100%" radius={12} /></div>
              <div className="tile-title">{p.name}</div><div className="t-sub">{plural(p.trackIds.length, 'track')}</div></Link>))}
        </div>
      )}
      {tab !== 'songs' && !({ artists, albums, playlists }[tab] || []).length && <div className="empty">{tx('search.nothing')}</div>}
    </div>
  );
}
export default function Search() { return <Suspense fallback={null}><SearchInner /></Suspense>; }
