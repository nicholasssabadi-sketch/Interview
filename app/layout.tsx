import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Jadwal Interview',
  description: 'Pilih jadwal interview Anda',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
