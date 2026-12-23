import { company } from '@/lib/company';
import { ShieldCheck } from '@/components/icons';

export default function SiteHeader() {
  return (
    <header className="bg-white border-b border-gray-100">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img src="/logo-icon.png" alt={`Logo ${company.name}`} className="h-9 w-auto shrink-0" />
          <div className="leading-tight min-w-0">
            <div className="text-sm font-bold text-brand-700 truncate">{company.name}</div>
            <div className="text-[11px] text-gray-500">Portal Rekrutmen</div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 rounded-full bg-leaf-50 border border-leaf-100 text-leaf-600 px-3 py-1 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" />
          <span>Halaman Resmi</span>
        </div>
      </div>
    </header>
  );
}
