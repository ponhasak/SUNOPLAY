# SUNOPLAY

A dark, Spotify-style web app for sharing your music with listeners for free. You add songs by copying them into folders on your computer; visitors just open the page and listen.

- **Folders are playlists.** Every folder inside `music/` is a playlist.
- **Add songs by copying.** Copy audio files (mp3, m4a, aac, flac, wav, ogg, opus, webm) into a playlist folder. They appear within a few seconds, or press the refresh button.
- Feed, Top Charts, Playlists, Favorites, Listen Later, History, My Stats, Search, Artist and Album pages, About us and Donate.
- Player with seek, volume, shuffle, repeat (all/one), queue, keyboard (Space, Shift+←/→) and lock-screen/headphone controls.
- Moving covers: the big cover of the playing song comes to life (records spin, waves flow, fire flickers, rain falls). It works by itself on every cover, with no video files. Code: `components/AnimatedCover.js`.
- Works on phones: drawer menu, compact player and a full-screen Now Playing view.

## Run it

Needs Node.js 18.18 or newer.

```bash
npm install
npm run dev          # http://localhost:3000
```

For everyday use, build once and run the faster production server:

```bash
npm run build
npm start
```

### Listen from your phone
Start with `npm start -- -H 0.0.0.0` (or `npm run dev -- -H 0.0.0.0`), then open `http://<your-computer-IP>:3000` on a phone connected to the same Wi-Fi. Find your IP with `ipconfig` on Windows.

## How data is stored

SUNOPLAY has no accounts and no sign-up. There are two kinds of data:

| What | Where it lives | Notes |
|---|---|---|
| A listener's **Favorites, Listen Later, History, My Stats** | That listener's browser (localStorage) | Private to them. Stays on that device. Clearing browser data erases it. **My Stats → Your data** lets them save a backup file and restore it on another phone or computer. |
| **Top Charts** (weekly / monthly / all-time plays) | `data/stats.json` on your server | Anonymous counts only: "song X was played N times on day D". A play counts after 30 seconds of listening; repeats from the same visitor within 2 minutes are ignored. |

Listeners can't create playlists, open folders or change anything on the server. The only thing they can send is "I listened to this song", and only for songs that exist.

**Adding music (you):** create a folder inside `music/` for each playlist and copy songs into it. New songs show up for listeners within a minute.

## Putting it online

SUNOPLAY reads songs from a real folder, so host it on a computer or VPS that keeps running (not Vercel or Netlify). An easy way from your own PC:

1. `npm run build` then `npm start`
2. Share it with a tunnel, e.g. Cloudflare Tunnel: `cloudflared tunnel --url http://localhost:3000` (or a named tunnel for your own domain).

## Your music folder

By default it's the `music/` folder in this project. To use a different folder, copy `.env.example` to `.env.local` and set:

```
MUSIC_DIR=D:\Music\SUNOPLAY
```

```
music/
  Chill Vibes/        -> playlist "Chill Vibes"
    song.mp3
    cover.jpg         -> optional playlist cover (cover/folder/front/artwork .jpg/.png/.webp)
  Workout/
    track.flac
  loose-song.mp3      -> shows in a "Singles" playlist
```

Titles, artists, albums, years and cover art are read from the files' tags.

**Cover images:** a song uses, in this order: an image with the same name next to it (`My Song.wav` + `My Song.jpg`/`.png`/`.webp`), then art embedded in the file, then the playlist cover. The playlist cover is `cover.jpg` (or `folder`/`front`/`artwork`), or any other image in the folder that isn't a song's own cover. This matters for `.wav` files from Suno, which usually have no picture inside. Without tags, a file named `Artist - Title.mp3` is split into artist and title.


## Customize

- **About us / Donate text:** edit `lib/site.js`.
- **Donate QR code:** replace `public/donate-qr.png` with your own QR image (KHQR, ABA, PayPal…), same file name.
- **Colors:** CSS variables at the top of `app/globals.css`.

Favorites, Listen Later, History and statistics are saved in the browser (localStorage), so each device keeps its own.

## Get the latest version on another PC

Download [`get-latest-from-github.bat`](https://github.com/ponhasak/SUNOPLAY/raw/main/get-latest-from-github.bat), put it **next to** your SUNOPLAY folder (for example in `D:\My Project\Next Js\`) and double-click it. It updates the folder from GitHub (or makes a fresh copy, keeping the old one as `SUNOPLAY-old-<date>` and bringing over your songs), then runs `npm install`.

To send your changes back to GitHub, double-click `push-to-github.bat` inside the SUNOPLAY folder.
