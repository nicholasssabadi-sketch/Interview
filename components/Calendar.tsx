'use client';

import { useState } from 'react';
import { HARI, BULAN, toDateKey } from '@/lib/types';

export type DateStatus = 'available' | 'full' | 'none';

type Props = {
  statusByDate: Record<string, DateStatus>;
  selectedDate: string | null;
  onSelectDate: (dateKey: string) => void;
  minDate?: Date;
};

export default function Calendar({ statusByDate, selectedDate, onSelectDate, minDate }: Props) {
  const today = minDate ?? new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = toDateKey(today);
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (Date | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  const canGoPrev = new Date(year, month, 1) > new Date(today.getFullYear(), today.getMonth(), 1);

  return (
    <div className="card p-4 sm:p-6">
      <div className="flex items-center justify-between mb-5">
        <button
          type="button"
          onClick={() => canGoPrev && setCursor(new Date(year, month - 1, 1))}
          disabled={!canGoPrev}
          aria-label="Bulan sebelumnya"
          className="w-9 h-9 rounded-full text-lg text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent"
        >
          ‹
        </button>
        <div className="font-bold text-gray-900">
          {BULAN[month]} {year}
        </div>
        <button
          type="button"
          onClick={() => setCursor(new Date(year, month + 1, 1))}
          aria-label="Bulan berikutnya"
          className="w-9 h-9 rounded-full text-lg text-gray-600 hover:bg-gray-100"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-gray-400 mb-2">
        {HARI.map((h) => (
          <div key={h}>{h}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((date, idx) => {
          if (!date) return <div key={idx} />;
          const key = toDateKey(date);
          const isPast = date < today;
          const status: DateStatus = isPast ? 'none' : statusByDate[key] ?? 'none';
          const isSelected = selectedDate === key;

          const base =
            'aspect-square rounded-xl flex items-center justify-center text-sm font-semibold transition border';
          let style = 'border-transparent text-gray-300 cursor-not-allowed';
          if (status === 'available') {
            style = isSelected
              ? 'border-brand-600 bg-brand-600 text-white shadow-md'
              : 'border-accent-200 bg-accent-50 text-accent-700 hover:bg-accent-100 hover:border-accent-500 cursor-pointer';
          } else if (status === 'full') {
            style = 'border-red-100 bg-red-50 text-red-500 cursor-not-allowed';
          } else if (key === todayKey) {
            style = 'border-gray-200 text-gray-400 cursor-not-allowed';
          }

          return (
            <button
              key={key}
              type="button"
              disabled={status !== 'available'}
              onClick={() => onSelectDate(key)}
              aria-label={`${date.getDate()} ${BULAN[month]} ${year}`}
              className={`${base} ${style}`}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-5 pt-4 border-t border-gray-100 text-xs text-gray-500">
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-accent-50 border border-accent-200" /> Tersedia
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-red-50 border border-red-100" /> Penuh
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-brand-600" /> Dipilih
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-gray-300 font-semibold">12</span> Belum dibuka
        </div>
      </div>
    </div>
  );
}
