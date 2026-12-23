import type { Metadata, Viewport } from 'next';
import { Anton, Bebas_Neue, Inter } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { SITE } from '@/content/donnees-site';
import { ScriptAdSense } from '@/components/shell/AdSense';
import './globals.css';

/* ───────────────────────────── Typographies ──────────────────────────────
   Titres massifs : Anton. Labels condensés : Bebas Neue. Texte : Inter.      */

const display = Anton({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-display',
});

const condensed = Bebas_Neue({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-condensed',
});

const body = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body',
});

/* ──────────────────────────────── Metadata ───────────────────────────────── */

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.nom} — ${SITE.accrocheCourte}`,
    template: `%s — ${SITE.nom}`,
  },
  description: SITE.description,
  applicationName: SITE.nom,
  keywords: [
    'Face2Flow',
    'média culturel',
    'culture urbaine',
    'diaspora congolaise',
    'rap',
    'mode',
    'podcast',
    'interview',
    'talents urbains',
  ],
  authors: [{ name: 'Face2Flow' }],
  creator: 'Face2Flow',
  publisher: 'Face2Flow',
  manifest: '/site.webmanifest',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: SITE.url,
    siteName: SITE.nom,
    title: `${SITE.nom} — ${SITE.accrocheCourte}`,
    description: SITE.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE.nom} — ${SITE.accrocheCourte}`,
    description: SITE.description,
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-96x96.png', type: 'image/png', sizes: '96x96' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  appleWebApp: {
    title: SITE.sigle,
    capable: true,
    statusBarStyle: 'black-translucent',
  },
  other: {
    // Vérification Bing reprise de l'ancien site
    'msvalidate.01': SITE.bingVerification,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
};

export const viewport: Viewport = {
  themeColor: '#000000',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

/* ──────────────────────────── JSON-LD Organization ───────────────────────── */

const jsonLdOrganisation = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE.nom,
  url: SITE.url,
  logo: `${SITE.url}/images/logo-f2f-removebg-preview.webp`,
  description: SITE.baseline,
  email: SITE.email,
  sameAs: [SITE.reseaux.instagram, SITE.reseaux.tiktok, SITE.reseaux.youtube],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="fr"
      className={`${display.variable} ${condensed.variable} ${body.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-f2f-black">
        <script
          type="application/ld+json"
          // JSON-LD statique, écrit par nous : aucune donnée extérieure.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrganisation) }}
        />
        {children}
        <Analytics />
        <ScriptAdSense />
      </body>
    </html>
  );
}
