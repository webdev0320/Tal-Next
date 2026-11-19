import { Inter, Outfit } from 'next/font/google';
import TopBar from '../components/TopBar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import FloatingConsultationButton from '../components/FloatingConsultationButton';
import ScrollProgress from '../components/ScrollProgress';
import IDVerificationModal from '../components/IDVerificationModal';
import JsonLd from '../components/JsonLd';
import Analytics from '../components/Analytics';
import { buildRootMetadata, getGlobalSeo } from '../lib/seo-settings';
import { getHeaderMenu } from '../lib/menu';
import '../tailwind.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

export async function generateMetadata() {
  return buildRootMetadata();
}

export default async function RootLayout({ children }) {
  const [seoSettings, menuItems] = await Promise.all([getGlobalSeo(), getHeaderMenu()]);

  return (
    <html lang={seoSettings.site?.language || 'en-GB'} className={`${inter.variable} ${outfit.variable}`}>
      <head>
        {/*
          The www -> non-www redirect is handled by a server-side 301 in
          public/.htaccess. Do not add an inline <script> here: React 19 warns
          ("Encountered a script tag while rendering React component") and never
          executes scripts rendered on the client.
        */}
        <Analytics verification={seoSettings.verification} analytics={seoSettings.analytics} />
      </head>
      <body className="antialiased">
        <ScrollProgress />
        <JsonLd org={seoSettings.organization} social={seoSettings.social} />
        <TopBar />
        <Navbar menuItems={menuItems} />
        <main>
          {children}
        </main>
        <Footer />
        <FloatingConsultationButton />
        <IDVerificationModal />
      </body>
    </html>
  );
}
