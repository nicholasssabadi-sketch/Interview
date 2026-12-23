'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { company } from '@/lib/company';
import Calendar, { DateStatus } from '@/components/Calendar';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { Check, ChevronLeft, Clock, Lock, MapPin, ShieldCheck, Video } from '@/components/icons';
import { Position, SlotAvailability, formatDateLong, formatTime } from '@/lib/types';

export const dynamic = 'force-dynamic';

type Step = 'form' | 'schedule' | 'done';

const HERO: Record<Step, { title: string; desc: string }> = {
  form: {
    title: 'Jadwalkan Interview Anda',
    desc: `Isi data diri Anda, lalu pilih hari dan jam interview di ${company.name}.`,
  },
  schedule: {
    title: 'Pilih Hari & Jam',
    desc: 'Tanggal berwarna biru tersedia untuk dipilih, tanggal merah sudah penuh.',
  },
  done: {
    title: 'Jadwal Terkonfirmasi',
    desc: 'Terima kasih, jadwal interview Anda sudah tercatat.',
  },
};

function Stepper({ current }: { current: number }) {
  const items = ['Data Diri', 'Pilih Jadwal', 'Selesai'];
  return (
    <ol className="flex items-center justify-center gap-2 sm:gap-3 mt-7 text-xs sm:text-sm">
      {items.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex items-center gap-2 sm:gap-3">
            <span
              className={`flex items-center gap-2 ${
                active ? 'text-white' : done ? 'text-white/90' : 'text-white/50'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  active
                    ? 'bg-white text-brand-700'
                    : done
                    ? 'bg-accent-500 text-white'
                    : 'bg-white/15 text-white/70'
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : i + 1}
              </span>
              <span className="font-medium">{label}</span>
            </span>
            {i < items.length - 1 && <span className="w-5 sm:w-10 h-px bg-white/30" />}
          </li>
        );
      })}
    </ol>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <span className="text-gray-500 shrink-0">{label}</span>
      <span className="font-semibold text-gray-900 text-right break-words min-w-0">{children}</span>
    </div>
  );
}

export default function CandidatePage() {
  const [step, setStep] = useState<Step>('form');
  const [positions, setPositions] = useState<Position[]>([]);
  const [positionsLoaded, setPositionsLoaded] = useState(false);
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
      .then(({ data }) => {
        setPositions(data ?? []);
        setPositionsLoaded(true);
      });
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
    () =>
      slots
        .filter((s) => s.date === selectedDate)
        .sort((a, b) => a.start_time.localeCompare(b.start_time)),
    [slots, selectedDate]
  );

  const positionName = positions.find((p) => p.id === positionId)?.name ?? '';
  const selectedSlot = slots.find((s) => s.id === selectedSlotId);

  async function handleConfirm() {
    if (!selectedSlotId) return;
    setSubmitting(true);
    setError(null);
    const { error } = await supabase.rpc('book_slot', {
      p_slot_id: selectedSlotId,
      p_candidate_name: name.trim(),
      p_position: positionName,
      p_candidate_phone: phone.trim(),
      p_candidate_email: email.trim(),
    });
    setSubmitting(false);
    if (error) {
      setError(
        error.message.includes('penuh')
          ? 'Maaf, jadwal ini baru saja penuh. Silakan pilih jam lain.'
          : 'Terjadi kesalahan, silakan coba lagi.'
      );
      loadSlots();
      setSelectedSlotId(null);
      return;
    }
    setStep('done');
  }

  const hero = HERO[step];
  const stepIndex = step === 'form' ? 0 : step === 'schedule' ? 1 : 3;

  const locationRow = selectedSlot?.location_type ? (
    <Row label={selectedSlot.location_type === 'online' ? 'Link Meeting' : 'Lokasi'}>
      <span className="inline-flex items-center gap-1.5">
        {selectedSlot.location_type === 'online' ? (
          <Video className="w-4 h-4 text-accent-600 shrink-0" />
        ) : (
          <MapPin className="w-4 h-4 text-accent-600 shrink-0" />
        )}
        {selectedSlot.location_info || 'Akan diinformasikan HR'}
      </span>
    </Row>
  ) : null;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <section className="relative overflow-hidden bg-gradient-to-br from-brand-800 via-brand-700 to-brand-600 text-white">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-accent-500/25 blur-3xl" />
        <div className="absolute -bottom-28 -left-16 w-72 h-72 rounded-full bg-leaf-500/20 blur-3xl" />
        <div className="relative max-w-4xl mx-auto px-4 pt-10 pb-28 text-center">
          <p className="text-xs font-semibold tracking-widest uppercase text-accent-200">
            Portal Rekrutmen Resmi
          </p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold">{hero.title}</h1>
          <p className="mt-2 text-sm sm:text-base text-white/80 max-w-xl mx-auto">{hero.desc}</p>
          <Stepper current={stepIndex} />
        </div>
      </section>

      <main className="relative z-10 flex-1 px-4 pb-12 -mt-20">
        <div className={`mx-auto ${step === 'schedule' ? 'max-w-4xl' : 'max-w-xl'}`}>
          {step === 'form' && (
            <form onSubmit={handleStartSchedule} className="card p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Data Diri</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Lengkapi data berikut untuk melanjutkan.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                  className="input"
                  placeholder="Nama sesuai KTP"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Posisi yang Dilamar <span className="text-red-500">*</span>
                </label>
                <select
                  value={positionId}
                  onChange={(e) => setPositionId(e.target.value)}
                  required
                  disabled={positionsLoaded && positions.length === 0}
                  className="input"
                >
                  <option value="">
                    {!positionsLoaded
                      ? 'Memuat posisi...'
                      : positions.length === 0
                      ? 'Belum ada posisi tersedia'
                      : 'Pilih posisi'}
                  </option>
                  {positions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Nomor Telepon <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    autoComplete="tel"
                    className="input"
                    placeholder="628xxxxxxxxxx"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className="input"
                    placeholder="nama@email.com"
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary">
                Lanjut Pilih Jadwal
              </button>

              <p className="flex items-start gap-2 text-xs text-gray-500">
                <Lock className="w-4 h-4 shrink-0 text-gray-400" />
                <span>{company.privacyNote}</span>
              </p>
            </form>
          )}

          {step === 'schedule' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="inline-flex items-center gap-1 rounded-full bg-white border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50 shrink-0"
                >
                  <ChevronLeft className="w-4 h-4" /> Ubah data
                </button>
                <div className="text-sm text-gray-600 truncate text-right">
                  <span className="font-semibold text-gray-900">{name}</span>
                  <span className="text-gray-400"> • </span>
                  {positionName}
                </div>
              </div>

              <div className="grid md:grid-cols-5 gap-4 items-start">
                <div className="md:col-span-3">
                  {loadingSlots ? (
                    <div className="card p-10 text-center text-sm text-gray-500">
                      Memuat jadwal...
                    </div>
                  ) : (
                    <>
                      <Calendar
                        statusByDate={statusByDate}
                        selectedDate={selectedDate}
                        onSelectDate={(d) => {
                          setSelectedDate(d);
                          setSelectedSlotId(null);
                          setError(null);
                        }}
                      />
                      {Object.keys(statusByDate).length === 0 && (
                        <p className="mt-3 text-sm text-gray-500 text-center">
                          Belum ada jadwal yang dibuka. Silakan kembali lagi nanti atau hubungi tim HR.
                        </p>
                      )}
                    </>
                  )}
                </div>

                <div className="md:col-span-2 card p-5">
                  {!selectedDate ? (
                    <div className="py-8 text-center">
                      <div className="mx-auto w-12 h-12 rounded-full bg-brand-50 flex items-center justify-center">
                        <Clock className="w-6 h-6 text-brand-500" />
                      </div>
                      <p className="mt-3 text-sm text-gray-500">
                        Pilih tanggal pada kalender untuk melihat jam yang tersedia.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Pilih Jam
                      </div>
                      <div className="mt-0.5 font-bold text-gray-900">
                        {formatDateLong(selectedDate)}
                      </div>

                      <div className="mt-4 space-y-2">
                        {slotsForSelectedDate.map((s) => {
                          const full = s.booked_count >= s.capacity;
                          const isSelected = selectedSlotId === s.id;
                          return (
                            <button
                              key={s.id}
                              type="button"
                              disabled={full}
                              onClick={() => {
                                setSelectedSlotId(s.id);
                                setError(null);
                              }}
                              className={`w-full flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                                full
                                  ? 'border-gray-100 bg-gray-50 text-gray-300 cursor-not-allowed'
                                  : isSelected
                                  ? 'border-brand-600 bg-brand-600 text-white shadow-md'
                                  : 'border-accent-200 bg-accent-50/60 text-brand-700 hover:bg-accent-50 hover:border-accent-500'
                              }`}
                            >
                              <span className="flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                {formatTime(s.start_time)} - {formatTime(s.end_time)}
                              </span>
                              <span className="text-xs font-medium opacity-80">
                                {full
                                  ? 'Penuh'
                                  : s.capacity > 1
                                  ? `Sisa ${s.capacity - s.booked_count}`
                                  : 'Tersedia'}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {selectedSlot && (
                        <div className="mt-5 pt-5 border-t border-gray-100 space-y-3">
                          <div className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                            Ringkasan
                          </div>
                          <div className="space-y-2">
                            <Row label="Nama">{name}</Row>
                            <Row label="Posisi">{positionName}</Row>
                            <Row label="Telepon">{phone}</Row>
                            <Row label="Email">{email}</Row>
                            <Row label="Jadwal">
                              {formatDateLong(selectedSlot.date)}
                              <br />
                              {formatTime(selectedSlot.start_time)} - {formatTime(selectedSlot.end_time)}
                            </Row>
                            {locationRow}
                          </div>
                          {error && <div className="text-sm text-red-500">{error}</div>}
                          <button
                            onClick={handleConfirm}
                            disabled={submitting}
                            className="btn-primary"
                          >
                            {submitting ? 'Menyimpan...' : 'Konfirmasi Jadwal'}
                          </button>
                        </div>
                      )}
                      {!selectedSlot && error && (
                        <div className="mt-4 text-sm text-red-500">{error}</div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {step === 'done' && selectedSlot && (
            <div className="card p-6 sm:p-8 text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-leaf-50 flex items-center justify-center">
                <Check className="w-8 h-8 text-leaf-600" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-gray-900">
                Jadwal Interview Berhasil Dikonfirmasi
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Terima kasih, {name}. Berikut jadwal interview Anda.
              </p>

              <div className="mt-6 rounded-xl bg-gray-50 border border-gray-100 p-4 text-left space-y-2.5">
                <Row label="Nama">{name}</Row>
                <Row label="Posisi">{positionName}</Row>
                <Row label="Tanggal">{formatDateLong(selectedSlot.date)}</Row>
                <Row label="Jam">
                  {formatTime(selectedSlot.start_time)} - {formatTime(selectedSlot.end_time)}
                </Row>
                {locationRow}
              </div>

              <p className="mt-5 text-xs text-gray-500">
                Simpan atau screenshot halaman ini sebagai bukti jadwal. Tim HR akan menghubungi Anda
                melalui nomor telepon atau email yang Anda daftarkan.
              </p>
            </div>
          )}

          <div className="mt-5 flex items-start gap-3 rounded-xl bg-white/80 border border-gray-200 px-4 py-3 text-xs text-gray-600">
            <ShieldCheck className="w-5 h-5 text-leaf-600 shrink-0" />
            <p>{company.notice}</p>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
