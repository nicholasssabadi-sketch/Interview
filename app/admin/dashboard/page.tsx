'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import PositionsManager from '@/components/PositionsManager';
import SlotsManager from '@/components/SlotsManager';
import BookingsList from '@/components/BookingsList';

export const dynamic = 'force-dynamic';

type Tab = 'slots' | 'positions' | 'bookings';

export default function DashboardPage() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [tab, setTab] = useState<Tab>('slots');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        router.replace('/admin/login');
      } else {
        setChecked(true);
      }
    });
  }, [router]);

  async function logout() {
    await supabase.auth.signOut();
    router.replace('/admin/login');
  }

  if (!checked) return null;

  const tabs: { key: Tab; label: string }[] = [
    { key: 'slots', label: 'Jadwal' },
    { key: 'positions', label: 'Posisi' },
    { key: 'bookings', label: 'Booking' },
  ];

  return (
    <main className="min-h-screen py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo-icon.png" alt="PT. Saras Subur Abadi" className="h-9 w-auto" />
            <h1 className="text-xl font-bold text-gray-900">Dashboard HR</h1>
          </div>
          <button onClick={logout} className="text-sm text-gray-500 hover:text-gray-700">
            Keluar
          </button>
        </div>

        <div className="flex gap-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                tab === t.key ? 'bg-brand-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'slots' && <SlotsManager />}
        {tab === 'positions' && <PositionsManager />}
        {tab === 'bookings' && <BookingsList />}
      </div>
    </main>
  );
}
