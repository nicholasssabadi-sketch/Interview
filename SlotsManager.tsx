'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { DEFAULT_TIME_TEMPLATES, SlotAvailability, formatTime, toDateKey } from '@/lib/types';

export default function SlotsManager() {
  const [slots, setSlots] = useState<SlotAvailability[]>([]);
  const [date, setDate] = useState(toDateKey(new Date()));
  const [start, setStart] = useState('09:00');
  const [end, setEnd] = useState('10:30');
  const [capacity, setCapacity] = useState(1);
  const [locationType, setLocationType] = useState<'online' | 'offline' | ''>('');
  const [locationInfo, setLocationInfo] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    const { data } = await supabase.rpc('get_slot_availability');
    setSlots(((data ?? []) as SlotAvailability[]).sort((a, b) => (a.date + a.start_time).localeCompare(b.date + b.start_time)));
  }

  useEffect(() => {
    load();
  }, []);

  async function addSlot(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await supabase.from('schedule_slots').insert({
      date,
      start_time: start,
      end_time: end,
      capacity,
      location_type: locationType || null,
      location_info: locationInfo || null,
    });
    setSaving(false);
    setLocationInfo('');
    load();
  }

  async function removeSlot(id: string) {
    if (!confirm('Hapus jadwal ini?')) return;
    await supabase.from('schedule_slots').delete().eq('id', id);
    load();
  }

  const grouped = slots.reduce<Record<string, SlotAvailability[]>>((acc, s) => {
    (acc[s.date] ??= []).push(s);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <form onSubmit={addSlot} className="card p-4 space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs font-medium text-gray-500 mb-1">Tanggal</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-2 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Jam Mulai</label>
            <input
              type="time"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-2 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Jam Selesai</label>
            <input
              type="time"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-2 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Kapasitas</label>
            <input
              type="number"
              min={1}
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              className="w-full rounded-lg border border-gray-300 px-2 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Template jam cepat</label>
          <div className="flex flex-wrap gap-2">
            {DEFAULT_TIME_TEMPLATES.map((t) => (
              <button
                type="button"
                key={t.start}
                onClick={() => {
                  setStart(t.start);
                  setEnd(t.end);
                }}
                className="text-xs rounded-full border border-gray-300 px-3 py-1 hover:bg-gray-50"
              >
                {t.start}-{t.end}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Tipe (opsional)</label>
            <select
              value={locationType}
              onChange={(e) => setLocationType(e.target.value as any)}
              className="w-full rounded-lg border border-gray-300 px-2 py-2 text-sm"
            >
              <option value="">-</option>
              <option value="online">Online</option>
              <option value="offline">Offline</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Link / Lokasi (opsional)</label>
            <input
              value={locationInfo}
              onChange={(e) => setLocationInfo(e.target.value)}
              placeholder="Link Zoom atau alamat"
              className="w-full rounded-lg border border-gray-300 px-2 py-2 text-sm"
            />
          </div>
        </div>

        <button
          disabled={saving}
          className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium rounded-lg px-4 py-2 disabled:opacity-60"
        >
          Tambah Jadwal
        </button>
      </form>

      <div className="space-y-3">
        {Object.keys(grouped).length === 0 && (
          <div className="card p-4 text-sm text-gray-400">Belum ada jadwal.</div>
        )}
        {Object.entries(grouped).map(([d, items]) => (
          <div key={d} className="card p-4">
            <div className="font-semibold text-sm text-gray-800 mb-2">{d}</div>
            <div className="space-y-1.5">
              {items.map((s) => {
                const full = s.booked_count >= s.capacity;
                return (
                  <div key={s.id} className="flex items-center justify-between text-sm">
                    <span className={full ? 'text-red-500' : 'text-gray-700'}>
                      {formatTime(s.start_time)}-{formatTime(s.end_time)} • {s.booked_count}/{s.capacity} terisi
                      {s.location_type ? ` • ${s.location_type}` : ''}
                    </span>
                    <button
                      onClick={() => removeSlot(s.id)}
                      className="text-xs font-medium text-red-500 hover:underline"
                    >
                      Hapus
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
