import './globals.css';
import { StoreProvider } from '@/components/Store';
import Shell from '@/components/Shell';
import { cookies, headers } from 'next/headers';
import { LANG_COOKIE, langFromRequest } from '@/lib/i18n';

export const metadata = {
  title: 'SUNOPLAY',
  description: 'Free music to listen to. ស្ដាប់តន្ត្រីដោយឥតគិតថ្លៃ។',
  icons: { icon: '/icon.svg' },
  manifest: '/manifest.webmanifest',
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0e0e0e' };

export default async function RootLayout({ children }) {
  const lang = langFromRequest((await cookies()).get(LANG_COOKIE)?.value, (await headers()).get('accept-language'));
  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Kantumruy+Pro:wght@400;500;600;700&display=swap" />
      </head>
      <body>
        <StoreProvider initialLang={lang}><Shell>{children}</Shell></StoreProvider>
      </body>
    </html>
  );
}
