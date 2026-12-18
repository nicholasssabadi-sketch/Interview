'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Booking, formatTime } from '@/lib/types';

// Sel CSV biasa: kutip ganda di-escape, dan awalan = + - @ dinetralkan
// supaya tidak dibaca sebagai rumus oleh Excel/Google Sheets.
function csvCell(value: string) {
  const v = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${v.replace(/"/g, '""')}"`;
}

// Nomor telepon ditulis sebagai teks supaya angka 0 di depan tidak hilang di Excel.
function csvPhone(value: string) {
  const clean = value.replace(/[^0-9+\- ]/g, '');
  return clean ? `"=""${clean}"""` : '""';
}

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

  function jam(b: Booking) {
    return b.schedule_slots
      ? `${formatTime(b.schedule_slots.start_time)}-${formatTime(b.schedule_slots.end_time)}`
      : '';
  }

  function exportCsv() {
    const header = ['Nama', 'Posisi', 'Tanggal', 'Jam', 'Nomor Telepon', 'Email']
      .map(csvCell)
      .join(',');
    const rows = bookings.map((b) =>
      [
        csvCell(b.candidate_name),
        csvCell(b.position),
        csvCell(b.schedule_slots?.date ?? ''),
        csvCell(jam(b)),
        csvPhone(b.candidate_phone ?? ''),
        csvCell(b.candidate_email ?? ''),
      ].join(',')
    );
    const csv = '\uFEFF' + [header, ...rows].join('\n');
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
              <th className="p-3 font-medium">Nomor Telepon</th>
              <th className="p-3 font-medium">Email</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="p-4 text-center text-gray-400">Memuat...</td>
              </tr>
            )}
            {!loading && bookings.length === 0 && (
              <tr>
                <td colSpan={6} className="p-4 text-center text-gray-400">Belum ada booking.</td>
              </tr>
            )}
            {bookings.map((b) => (
              <tr key={b.id} className="border-b last:border-0">
                <td className="p-3 text-gray-800">{b.candidate_name}</td>
                <td className="p-3 text-gray-600">{b.position}</td>
                <td className="p-3 text-gray-600">{b.schedule_slots?.date}</td>
                <td className="p-3 text-gray-600 whitespace-nowrap">{jam(b)}</td>
                <td className="p-3 text-gray-600 whitespace-nowrap">{b.candidate_phone || '-'}</td>
                <td className="p-3 text-gray-600">{b.candidate_email || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
