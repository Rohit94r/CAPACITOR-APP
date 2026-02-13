import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import NavHeader from '../components/NavHeader';
import SupabaseAuthListener from '../components/SupabaseAuthListener';
import CapacitorInit from '../components/CapacitorInit';


const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Roomezes - Student-Centric Digital Platform',
  description: 'A platform for campus living & daily services at Atharva College',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-SW11CT1S89"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-SW11CT1S89');
            `,
          }}
        />
      </head>
      <body className={`${inter.className} bg-white`}>
        <CapacitorInit />
        <SupabaseAuthListener />
        <NavHeader />
        <div className="min-h-screen pt-16 bg-white">
          {children}
        </div>
      </body>
    </html>
  );
}
