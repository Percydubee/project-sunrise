import './globals.css';
import { Manrope } from 'next/font/google';

// Load the "Manrope" font - professional, modern, and highly readable
const manrope = Manrope({ 
  subsets: ['latin'],
  variable: '--font-manrope',
});

export const metadata = {
  title: 'Project Sunrise | African-Led AOD Support',
  description: 'Victoria’s premier African-led Alcohol and Other Drug (AOD) initiative. Funded by VACAP, led by AAWB. Culturally safe clinical support for youth 12-30.',
  keywords: ['AOD Victoria', 'African Youth Support', 'Project Sunrise', 'AAWB', 'VACAP'],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${manrope.variable} font-sans bg-[#FFBF3F] antialiased`}>
        {children}
      </body>
    </html>
  );
}