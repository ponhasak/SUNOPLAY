// Edit this file to change the About Us and Donate pages.
export const site = {
  name: 'SUNOPLAY',
  tagline: 'Free music, made with heart. Just press play.',
  creator: 'Chun Ponhasak',
  creatorRole: 'Music creator & developer',
  contactEmail: '',          // e.g. 'hello@example.com' (leave empty to hide)
  website: '',               // e.g. 'https://youtube.com/@yourchannel' (leave empty to hide)
  about: [
    'SUNOPLAY is where I share my music with everyone, free. No account, no sign-up, no ads: open the page and listen.',
    'The songs are made with AI tools like Suno and finished by hand, from Khmer lofi and chill mixes to whatever comes next. New songs are added regularly, so come back often.',
  ],
  features: [
    ['Free to listen', 'Every song streams free. No account or subscription needed.'],
    ['Playlists by mood', 'Songs are grouped into playlists so you can pick a vibe and press play.'],
    ['Your own favorites', 'Like songs, save them for later and see your history. It stays on your device.'],
    ['Works on your phone', 'Listen on any phone or computer, with lock-screen controls on mobile.'],
  ],
  donate: {
    // Replace public/donate-qr.png with your own QR image (KHQR, ABA, PayPal, etc.)
    qrImage: '/donate-qr.png',
    title: 'Support the music',
    message: 'All songs on SUNOPLAY are free. If you enjoy them, you can support new music with a small donation. Scan the QR code with your banking app. Every bit helps keep the songs coming.',
    accountName: '',         // e.g. 'CHUN PONHASAK' (leave empty to hide)
    accountNote: '',         // e.g. 'ABA / KHQR accepted'
  },
};
