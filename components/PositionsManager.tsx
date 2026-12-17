'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Position } from '@/lib/types';

export default function PositionsManager() {
  const [positions, setPositions] = useState<Position[]>([]);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  async function load() {
    const { data } = await supabase.from('positions').select('*').order('name');
    setPositions(data ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  async function addPosition(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    await supabase.from('positions').insert({ name: name.trim() });
    setName('');
    setLoading(false);
    load();
  }

  async function toggleActive(p: Position) {
    await supabase.from('positions').update({ is_active: !p.is_active }).eq('id', p.id);
    load();
  }

  async function remove(p: Position) {
    if (!confirm(`Hapus posisi "${p.name}"?`)) return;
    await supabase.from('positions').delete().eq('id', p.id);
    load();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={addPosition} className="card p-4 flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama posisi, mis. Software Engineer"
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <button
          disabled={loading}
          className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium rounded-lg px-4 disabled:opacity-60"
        >
          Tambah
        </button>
      </form>

      <div className="card divide-y">
        {positions.length === 0 && (
          <div className="p-4 text-sm text-gray-400">Belum ada posisi.</div>
        )}
        {positions.map((p) => (
          <div key={p.id} className="flex items-center justify-between p-3 px-4">
            <span className={`text-sm ${p.is_active ? 'text-gray-800' : 'text-gray-400 line-through'}`}>
              {p.name}
            </span>
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleActive(p)}
                className="text-xs font-medium text-brand-600 hover:underline"
              >
                {p.is_active ? 'Nonaktifkan' : 'Aktifkan'}
              </button>
              <button
                onClick={() => remove(p)}
                className="text-xs font-medium text-red-500 hover:underline"
              >
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
