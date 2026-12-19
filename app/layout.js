import './globals.css';
import { StoreProvider } from '@/components/Store';
import Shell from '@/components/Shell';

export const metadata = {
  title: 'SUNOPLAY',
  description: 'Play music straight from folders on your computer.',
  icons: { icon: '/icon.svg' },
  manifest: '/manifest.webmanifest',
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0e0e0e' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" />
      </head>
      <body>
        <StoreProvider><Shell>{children}</Shell></StoreProvider>
      </body>
    </html>
  );
}
