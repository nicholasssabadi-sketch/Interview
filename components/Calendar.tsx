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
    <div className="card p-4 sm:p-5">
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => canGoPrev && setCursor(new Date(year, month - 1, 1))}
          disabled={!canGoPrev}
          className="px-3 py-1 rounded-lg text-sm font-medium disabled:opacity-30 hover:bg-gray-100"
        >
          ‹
        </button>
        <div className="font-semibold text-gray-800">
          {BULAN[month]} {year}
        </div>
        <button
          type="button"
          onClick={() => setCursor(new Date(year, month + 1, 1))}
          className="px-3 py-1 rounded-lg text-sm font-medium hover:bg-gray-100"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-gray-400 mb-2">
        {HARI.map((h) => (
          <div key={h}>{h}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((date, idx) => {
          if (!date) return <div key={idx} />;
          const key = toDateKey(date);
          const isPast = date < today;
          const status: DateStatus = isPast ? 'none' : statusByDate[key] ?? 'none';
          const isSelected = selectedDate === key;

          const base =
            'aspect-square rounded-xl flex items-center justify-center text-sm font-medium transition';
          let style = 'text-gray-300 cursor-not-allowed';
          if (status === 'available') {
            style = isSelected
              ? 'bg-brand-600 text-white shadow-sm'
              : 'bg-brand-50 text-brand-700 hover:bg-brand-100 cursor-pointer';
          } else if (status === 'full') {
            style = 'bg-red-50 text-red-400 cursor-not-allowed';
          }

          return (
            <button
              key={key}
              type="button"
              disabled={status !== 'available'}
              onClick={() => onSelectDate(key)}
              className={`${base} ${style}`}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-4 mt-4 text-xs text-gray-500">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-brand-50 border border-brand-200" /> Tersedia
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-red-50 border border-red-200" /> Penuh
        </div>
      </div>
    </div>
  );
}
