// app/layout.js
import { Bodoni_Moda, Space_Grotesk, Space_Mono } from 'next/font/google';
import GlobalPincushionWarp from '@/components/GlobalPincushionWarp';

const bodoni = Bodoni_Moda({
  subsets: ['latin'],
  weight: ['700', '800', '900'],
  variable: '--font-serif-display',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-mono',
});

export const metadata = {
  title: 'Leo Liu — 3D, Compositing & Visual Effects',
  description: 'Selected works in 3D modeling, look development, compositing, and technical art.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${bodoni.variable} ${spaceGrotesk.variable} ${spaceMono.variable}`}>
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: '#080808',
          color: '#E8E8E6',
          fontFamily: 'var(--font-sans), -apple-system, sans-serif',
          minHeight: '100vh',
          overflowX: 'hidden',
          WebkitFontSmoothing: 'antialiased',
        }}
      >
        <GlobalPincushionWarp>{children}</GlobalPincushionWarp>
      </body>
    </html>
  );
}