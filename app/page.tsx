'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import Calendar, { DateStatus } from '@/components/Calendar';
import { Position, SlotAvailability, formatTime, toDateKey } from '@/lib/types';

export const dynamic = 'force-dynamic';

type Step = 'form' | 'schedule' | 'done';

export default function CandidatePage() {
  const [step, setStep] = useState<Step>('form');
  const [positions, setPositions] = useState<Position[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [positionId, setPositionId] = useState('');

  const [slots, setSlots] = useState<SlotAvailability[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from('positions')
      .select('*')
      .eq('is_active', true)
      .order('name')
      .then(({ data }) => setPositions(data ?? []));
  }, []);

  async function loadSlots() {
    setLoadingSlots(true);
    const { data, error } = await supabase.rpc('get_slot_availability');
    if (!error) setSlots((data ?? []) as SlotAvailability[]);
    setLoadingSlots(false);
  }

  function handleStartSchedule(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !positionId || !phone.trim() || !email.trim()) return;
    loadSlots();
    setStep('schedule');
  }

  const statusByDate = useMemo(() => {
    const map: Record<string, DateStatus> = {};
    for (const s of slots) {
      const hasSpace = s.booked_count < s.capacity;
      const current = map[s.date];
      if (hasSpace) {
        map[s.date] = 'available';
      } else if (current !== 'available') {
        map[s.date] = 'full';
      }
    }
    return map;
  }, [slots]);

  const slotsForSelectedDate = useMemo(
    () => slots.filter((s) => s.date === selectedDate).sort((a, b) => a.start_time.localeCompare(b.start_time)),
    [slots, selectedDate]
  );

  async function handleConfirm() {
    if (!selectedSlotId) return;
    setSubmitting(true);
    setError(null);
    const positionName = positions.find((p) => p.id === positionId)?.name ?? '';
    const { error } = await supabase.rpc('book_slot', {
      p_slot_id: selectedSlotId,
      p_candidate_name: name.trim(),
      p_candidate_phone: phone.trim(),
      p_candidate_email: email.trim(),
      p_position: positionName,
    });
    setSubmitting(false);
    if (error) {
      setError(error.message.includes('penuh') ? 'Maaf, jadwal ini baru saja penuh. Silakan pilih jam lain.' : 'Terjadi kesalahan, coba lagi.');
      loadSlots();
      setSelectedSlotId(null);
      return;
    }
    setStep('done');
  }

  const selectedSlot = slots.find((s) => s.id === selectedSlotId);

  return (
    <main className="min-h-screen py-10 px-4">
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Jadwal Interview</h1>
        <p className="text-gray-500 mb-6 text-sm">
          Isi data Anda lalu pilih hari dan jam interview yang tersedia.
        </p>

        {step === 'form' && (
          <form onSubmit={handleStartSchedule} className="card p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="Nama Anda"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Posisi yang Dilamar</label>
              <select
                value={positionId}
                onChange={(e) => setPositionId(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">Pilih posisi</option>
                {positions.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Telepon</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="08xxxxxxxxxx"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="nama@email.com"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-medium rounded-lg py-2.5 text-sm transition"
            >
              Lanjut Pilih Jadwal
            </button>
          </form>
        )}

        {step === 'schedule' && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setStep('form')}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              ← Ubah data
            </button>

            {loadingSlots ? (
              <div className="card p-6 text-center text-sm text-gray-500">Memuat jadwal...</div>
            ) : (
              <Calendar
                statusByDate={statusByDate}
                selectedDate={selectedDate}
                onSelectDate={(d) => {
                  setSelectedDate(d);
                  setSelectedSlotId(null);
                }}
              />
            )}

            {selectedDate && (
              <div className="card p-5">
                <div className="font-semibold text-gray-800 mb-3 text-sm">Pilih Jam</div>
                <div className="grid grid-cols-2 gap-2">
                  {slotsForSelectedDate.map((s) => {
                    const full = s.booked_count >= s.capacity;
                    const isSelected = selectedSlotId === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        disabled={full}
                        onClick={() => setSelectedSlotId(s.id)}
                        className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                          full
                            ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                            : isSelected
                            ? 'border-brand-600 bg-brand-600 text-white'
                            : 'border-brand-200 text-brand-700 hover:bg-brand-50'
                        }`}
                      >
                        {formatTime(s.start_time)} - {formatTime(s.end_time)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {selectedSlot && (
              <div className="card p-5 space-y-3">
                <div className="font-semibold text-gray-800 text-sm">Konfirmasi Jadwal</div>
                <div className="text-sm text-gray-600 space-y-1">
                  <div>Nama: <span className="font-medium text-gray-800">{name}</span></div>
                  <div>Posisi: <span className="font-medium text-gray-800">{positions.find((p) => p.id === positionId)?.name}</span></div>
                  <div>Nomor Telepon: <span className="font-medium text-gray-800">{phone}</span></div>
                  <div>Email: <span className="font-medium text-gray-800">{email}</span></div>
                  <div>
                    Jadwal:{' '}
                    <span className="font-medium text-gray-800">
                      {selectedDate} • {formatTime(selectedSlot.start_time)}-{formatTime(selectedSlot.end_time)}
                    </span>
                  </div>
                  {selectedSlot.location_type && (
                    <div>
                      {selectedSlot.location_type === 'online' ? 'Link Meeting' : 'Lokasi'}:{' '}
                      <span className="font-medium text-gray-800">
                        {selectedSlot.location_info || 'Akan diinformasikan HR'}
                      </span>
                    </div>
                  )}
                </div>
                {error && <div className="text-sm text-red-500">{error}</div>}
                <button
                  onClick={handleConfirm}
                  disabled={submitting}
                  className="w-full bg-brand-600 hover:bg-brand-700 text-white font-medium rounded-lg py-2.5 text-sm transition disabled:opacity-60"
                >
                  {submitting ? 'Menyimpan...' : 'Konfirmasi Jadwal'}
                </button>
              </div>
            )}
          </div>
        )}

        {step === 'done' && (
          <div className="card p-8 text-center space-y-3">
            <div className="text-3xl">✅</div>
            <div className="font-semibold text-gray-800">Jadwal berhasil dikonfirmasi!</div>
            <p className="text-sm text-gray-500">
              Terima kasih {name}, tim HR akan menghubungi Anda menjelang jadwal interview.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
