import { getLibrary, listCovers } from '@/lib/library';
import { playCounts } from '@/lib/stats';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const lib = await getLibrary();
    // Visitors never see folder paths on the server.
    return Response.json({
      scannedAt: lib.scannedAt,
      tracks: lib.tracks,
      playlists: lib.playlists.map(({ path, ...p }) => p),
      charts: playCounts(),
      covers: await listCovers(),
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    return Response.json({ error: String(e.message || e) }, { status: 500 });
  }
}
