import { company } from '@/lib/company';

export default function SiteFooter() {
  const hasContact = company.contactEmail || company.contactPhone || company.website;
  return (
    <footer className="mt-auto bg-white border-t border-gray-100">
      <div className="max-w-4xl mx-auto px-4 py-8 flex flex-col items-center gap-3 text-center">
        <img src="/logo.png" alt={company.name} className="h-16 w-auto" />
        <p className="text-xs text-gray-500">
          Halaman ini dikelola oleh tim HR {company.name}.
        </p>
        {hasContact && (
          <p className="text-xs text-gray-500">
            {[company.website, company.contactEmail, company.contactPhone]
              .filter(Boolean)
              .join('  •  ')}
          </p>
        )}
        <p className="text-xs text-gray-400">© {company.name}. Hak cipta dilindungi.</p>
      </div>
    </footer>
  );
}
