export type Position = {
  id: string;
  name: string;
  is_active: boolean;
};

export type SlotAvailability = {
  id: string;
  date: string; // YYYY-MM-DD
  start_time: string; // HH:MM:SS
  end_time: string; // HH:MM:SS
  capacity: number;
  location_type: 'online' | 'offline' | null;
  location_info: string | null;
  booked_count: number;
};

export type Booking = {
  id: string;
  slot_id: string;
  candidate_name: string;
  candidate_phone: string | null;
  candidate_email: string | null;
  position: string;
  created_at: string;
  schedule_slots: {
    date: string;
    start_time: string;
    end_time: string;
  } | null;
};

export const DEFAULT_TIME_TEMPLATES = [
  { start: '09:00', end: '10:30' },
  { start: '10:30', end: '12:00' },
  { start: '13:00', end: '14:30' },
  { start: '14:30', end: '15:30' },
  { start: '15:30', end: '17:00' },
];

export function formatTime(t: string) {
  return t.slice(0, 5);
}

export function toDateKey(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
export const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export const HARI_PANJANG = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

// '2027-01-05' -> 'Selasa, 5 Januari 2027'
export function formatDateLong(key: string) {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return `${HARI_PANJANG[dt.getDay()]}, ${d} ${BULAN[m - 1]} ${y}`;
}
