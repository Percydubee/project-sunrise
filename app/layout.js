import './globals.css';
import { Manrope } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next'; // Analytics component for tracking

// Load the "Manrope" font - professional, modern, and highly readable
const manrope = Manrope({ 
  subsets: ['latin'],
  variable: '--font-manrope',
});

export const metadata = {
  title: 'Project Sunrise | African-Led AOD Support',
  description: 'Victoria’s premier African-led Alcohol and Other Drug (AOD) initiative. Funded by VACAP, led by AAWB. Culturally safe clinical support for youth 12-30.',
  keywords: ['AOD Victoria', 'African Youth Support', 'Project Sunrise', 'AAWB', 'VACAP'],
  // 2. Added the Social Sharing (OpenGraph) data below
  metadataBase: new URL("https://theprojectsunrise.org"),
  openGraph: {
    title: 'Project Sunrise | African-Led AOD Support',
    description: 'Victoria’s premier African-led Alcohol and Other Drug (AOD) initiative.',
    url: 'https://theprojectsunrise.org',
    siteName: 'Project Sunrise',
    images: [
      {
        url: '/og-image.jpg', // Make sure you drop an image named this into your public folder!
        width: 1200,
        height: 630,
        alt: 'Project Sunrise - Dignity in Recovery',
      },
    ],
    locale: 'en_AU',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${manrope.variable} font-sans bg-[#FFBF3F] antialiased`}>
        {children}
        {/* 3. Added the Analytics component below children */}
        <Analytics />
      </body>
    </html>
  );
}