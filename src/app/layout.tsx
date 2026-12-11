import type { Metadata, Viewport } from 'next';
import { Cabin } from 'next/font/google';
import Script from 'next/script';
import { Analytics } from '@vercel/analytics/react';
import BugReportButton from '@/components/BugReportButton';
import { MatomoPrechody } from '@/components/MatomoPrechody';
import './globals.css';
import { SITE_URL } from '@/lib/site.mjs';

const cabin = Cabin({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '600', '700'],
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0074e4',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Najdi si svou střední školu | Přijímačky na střední školy',
    template: '%s | Přijímačky na střední školy',
  },
  description:
    'Prozkoumejte střední školy, obory a možnosti dojíždění. Kalendář přijímání 2027 a historické výsledky škol do roku 2026.',
  keywords: [
    'přijímací zkoušky',
    'střední škola',
    'gymnázium',
    'přijímačky',
    'simulátor',
    'JPZ',
    'CERMAT',
    'body',
    'šance na přijetí',
  ],
  authors: [{ name: 'Přijímačky na školu' }],
  creator: 'Přijímačky na školu',
  publisher: 'Přijímačky na školu',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'cs_CZ',
    url: SITE_URL,
    siteName: 'Přijímačky na školu',
    title: 'Vyhledávání středních škol, přijímačky a dojíždění',
    description:
      'Najděte si střední školu a ověřte dojíždění. Kalendář přijímání 2027 a historické výsledky škol do roku 2026.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vyhledávání středních škol, přijímačky a dojíždění',
    description:
      'Najděte si střední školu a ověřte dojíždění. Kalendář přijímání 2027 a historické výsledky škol do roku 2026.',
  },
  icons: {
    icon: '/icon.svg',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // data-scroll-behavior: Next.js vypne plynulé posouvání z globals.css při přechodu mezi stránkami,
    // jinak se nová stránka otevře posunutá (#638).
    <html lang="cs" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className={`antialiased min-h-screen ${cabin.className}`} style={{ backgroundColor: '#ffffff', color: '#28313b' }}>
        {children}
        <BugReportButton />
        <Analytics />
        <MatomoPrechody />
        <Script
          id="matomo-analytics"
          strategy="lazyOnload"
          dangerouslySetInnerHTML={{
            // Měří se jen produkční doména: náhledy a kopie na vercel.app by míchaly cizí
            // návštěvy do řady webu (SEO audit 20. 9. 2026, oddíl 6). Bez `_paq` nic dalšího neměří.
            __html: `
              if (window.location.hostname === '${new URL(SITE_URL).hostname}') {
              var _paq = window._paq = window._paq || [];
              _paq.push(['enableHeartBeatTimer']);
              _paq.push(['trackPageView']);
              _paq.push(['enableLinkTracking']);
              (function() {
                var u="https://ma.hlidacstatu.cz/";
                _paq.push(['setTrackerUrl', u+'matomo.php']);
                _paq.push(['setSiteId', '7']);
                var d=document, g=d.createElement('script'), s=d.getElementsByTagName('script')[0];
                g.async=true; g.src=u+'matomo.js'; s.parentNode.insertBefore(g,s);
              })();
              }
            `,
          }}
        />
        {/* Clicky běží vedle Matoma, ne místo něj: Matomo je dlouhodobá řada
            návštěvnosti, Clicky dává čtení návštěv v reálném čase. Adresa je
            zapsaná s https, ne protokolově relativní `//` — web jede jen po
            https a relativní tvar je zbytečné dědictví.

            V CSP (next.config.ts) musí být `*.getclicky.com` i `clicky.com`,
            a to ve `script-src` i `connect-src` — tak to žádá dokumentace
            Clicky. Konkrétní hostitele vyjmenovat nestačí: skript si sahá na
            víc domén, než je z úryvku kódu vidět. Bez toho se zablokuje tiše,
            v kódu vypadá nasazený a neměří nic.

            Pozor i na `Referrer-Policy`: při `same-origin` nebo `no-referrer`
            Clicky návštěvu zahodí kvůli ověření domény. Web posílá
            `strict-origin-when-cross-origin`, což původ domény předá. */}
        <Script
          id="clicky-analytics"
          src="https://static.getclicky.com/js"
          data-id="101500959"
          strategy="lazyOnload"
          {...({ fetchPriority: 'low' } as Record<string, string>)}
        />
      </body>
    </html>
  );
}
