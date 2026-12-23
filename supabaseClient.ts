import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // eslint-disable-next-line no-console
  console.warn(
    'Supabase env vars belum diisi (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY). ' +
      'Cek .env.local (lokal) atau Environment Variables di Vercel (production).'
  );
}

// Fallback placeholder dipakai HANYA supaya proses build tidak crash saat env
// var belum tersedia di build-time. Saat runtime, jika env var asli tidak
// diisi, request ke Supabase akan gagal dengan pesan error yang jelas,
// bukan meng-crash seluruh deployment.
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
);
