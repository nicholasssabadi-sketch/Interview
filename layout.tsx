import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { company } from '@/lib/company';
import './globals.css';

const font = Plus_Jakarta_Sans({ subsets: ['latin'], display: 'swap' });

export const metadata: Metadata = {
  title: `Jadwal Interview | ${company.name}`,
  description: `Portal resmi penjadwalan interview ${company.name}`,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className={font.className}>{children}</body>
    </html>
  );
}
