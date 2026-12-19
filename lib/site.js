// Edit this file to change the About Us and Donate pages.
// Each text has an English (en) and a Khmer (km) version.
export const site = {
  name: 'SUNOPLAY',
  creator: 'Chun Ponhasak',
  contactEmail: '',          // e.g. 'hello@example.com' (leave empty to hide)
  website: '',               // e.g. 'https://youtube.com/@yourchannel' (leave empty to hide)
  tagline: {
    en: 'Free music, made with heart. Just press play.',
    km: 'តន្ត្រីឥតគិតថ្លៃ បង្កើតឡើងដោយបេះដូង។ គ្រាន់តែចុចចាក់។',
  },
  creatorRole: {
    en: 'Music creator & developer',
    km: 'អ្នកបង្កើតតន្ត្រី និងអ្នកអភិវឌ្ឍន៍',
  },
  about: {
    en: [
      'SUNOPLAY is where I share my music with everyone, free. No account, no sign-up, no ads: open the page and listen.',
      'The songs are made with AI tools like Suno and finished by hand, from Khmer lofi and chill mixes to whatever comes next. New songs are added regularly, so come back often.',
    ],
    km: [
      'SUNOPLAY គឺជាកន្លែងដែលខ្ញុំចែករំលែកតន្ត្រីរបស់ខ្ញុំជូនគ្រប់គ្នាដោយឥតគិតថ្លៃ។ មិនចាំបាច់មានគណនី មិនចាំបាច់ចុះឈ្មោះ គ្មានការផ្សាយពាណិជ្ជកម្ម៖ គ្រាន់តែបើកទំព័រ ហើយស្ដាប់។',
      'បទចម្រៀងត្រូវបានបង្កើតដោយឧបករណ៍ AI ដូចជា Suno ហើយកែសម្រួលដោយដៃ ចាប់ពីបទ Khmer lofi និងបទស្ដាប់កម្សាន្ត។ បទថ្មីៗត្រូវបានបន្ថែមជាប្រចាំ សូមត្រឡប់មកវិញញឹកញាប់។',
    ],
  },
  features: {
    en: [
      ['Free to listen', 'Every song streams free. No account or subscription needed.'],
      ['Playlists by mood', 'Songs are grouped into playlists so you can pick a vibe and press play.'],
      ['Listen Later & Recently Played', 'Save songs for later and see what you played. It stays in your browser, on your device.'],
      ['Works on your phone', 'Listen on any phone or computer, with lock-screen controls on mobile.'],
    ],
    km: [
      ['ស្ដាប់ដោយឥតគិតថ្លៃ', 'គ្រប់បទទាំងអស់ស្ដាប់បានដោយឥតគិតថ្លៃ។ មិនចាំបាច់មានគណនី ឬការជាវ។'],
      ['បញ្ជីចាក់តាមអារម្មណ៍', 'បទចម្រៀងត្រូវបានរៀបជាបញ្ជីចាក់ ដើម្បីឱ្យអ្នកជ្រើសរើសអារម្មណ៍ ហើយចុចចាក់។'],
      ['ស្ដាប់ពេលក្រោយ និងបទទើបស្ដាប់', 'រក្សាទុកបទសម្រាប់ស្ដាប់ពេលក្រោយ និងមើលបទដែលអ្នកបានចាក់។ ទិន្នន័យនៅក្នុងកម្មវិធីរុករក លើឧបករណ៍របស់អ្នក។'],
      ['ប្រើបានលើទូរស័ព្ទ', 'ស្ដាប់បានលើទូរស័ព្ទ ឬកុំព្យូទ័រណាមួយ ហើយអាចបញ្ជាពីអេក្រង់ចាក់សោលើទូរស័ព្ទ។'],
    ],
  },
  donate: {
    // Replace public/donate-qr.png with your own QR image (KHQR, ABA, PayPal, etc.)
    qrImage: '/donate-qr.png',
    title: { en: 'Support the music', km: 'គាំទ្រតន្ត្រី' },
    message: {
      en: 'All songs on SUNOPLAY are free. If you enjoy them, you can support new music with a small donation. Scan the QR code with your banking app. Every bit helps keep the songs coming.',
      km: 'បទចម្រៀងទាំងអស់នៅលើ SUNOPLAY គឺឥតគិតថ្លៃ។ បើអ្នកចូលចិត្ត អ្នកអាចគាំទ្រតន្ត្រីថ្មីៗដោយការបរិច្ចាគតិចតួច។ ស្កេនកូដ QR ជាមួយកម្មវិធីធនាគាររបស់អ្នក។ រាល់ការគាំទ្រជួយឱ្យមានបទថ្មីៗបន្តទៀត។',
    },
    accountName: '',         // e.g. 'CHUN PONHASAK' (leave empty to hide)
    accountNote: '',         // e.g. 'ABA / KHQR accepted'
  },
};

// Pick the right language from a { en, km } value.
export const pick = (v, lang) => (v && typeof v === 'object' && !Array.isArray(v) ? v[lang] ?? v.en : v);
