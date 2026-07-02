import type { Metadata } from 'next';
import { Inter, Aleo } from 'next/font/google';
import ThemeRegistry from '../shared/ThemeRegistry';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const aleo = Aleo({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-aleo',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'HoGrow - Automação de Relatórios',
  description: 'Gere relatórios comerciais estruturados a partir de áudios de visitas com IA.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${aleo.variable}`}>
      <body style={{ margin: 0, padding: 0 }}>
        <ThemeRegistry>{children}</ThemeRegistry>
      </body>
    </html>
  );
}
