'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Booking, formatTime } from '@/lib/types';

export default function BookingsList() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from('bookings')
      .select('*, schedule_slots(date, start_time, end_time)')
      .order('created_at', { ascending: false });
    setBookings((data ?? []) as unknown as Booking[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function exportCsv() {
    const header = ['Nama', 'Posisi', 'Tanggal', 'Jam', 'Waktu Booking'];
    const rows = bookings.map((b) => [
      b.candidate_name,
      b.position,
      b.schedule_slots?.date ?? '',
      b.schedule_slots ? `${formatTime(b.schedule_slots.start_time)}-${formatTime(b.schedule_slots.end_time)}` : '',
      new Date(b.created_at).toLocaleString('id-ID'),
    ]);
    const csv = [header, ...rows].map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'daftar-booking-interview.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={exportCsv}
          disabled={bookings.length === 0}
          className="text-sm font-medium bg-white border border-gray-300 rounded-lg px-3 py-1.5 hover:bg-gray-50 disabled:opacity-50"
        >
          Export CSV
        </button>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b">
              <th className="p-3 font-medium">Nama</th>
              <th className="p-3 font-medium">Posisi</th>
              <th className="p-3 font-medium">Tanggal</th>
              <th className="p-3 font-medium">Jam</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={4} className="p-4 text-center text-gray-400">Memuat...</td>
              </tr>
            )}
            {!loading && bookings.length === 0 && (
              <tr>
                <td colSpan={4} className="p-4 text-center text-gray-400">Belum ada booking.</td>
              </tr>
            )}
            {bookings.map((b) => (
              <tr key={b.id} className="border-b last:border-0">
                <td className="p-3 text-gray-800">{b.candidate_name}</td>
                <td className="p-3 text-gray-600">{b.position}</td>
                <td className="p-3 text-gray-600">{b.schedule_slots?.date}</td>
                <td className="p-3 text-gray-600">
                  {b.schedule_slots && `${formatTime(b.schedule_slots.start_time)}-${formatTime(b.schedule_slots.end_time)}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
