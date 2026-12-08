import type { Metadata } from 'next';
import JsonLd from '@/components/shared/JsonLd';
import { buildMetadata, breadcrumbSchema, PAGE_SEO } from '@/lib/seo';

export const metadata: Metadata = buildMetadata(PAGE_SEO.aircraftSalesLeasing);

export default function AircraftSalesLeasingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd
        schema={breadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Aircraft Sales & Leasing', path: '/aircraft-sales-leasing' },
        ])}
      />
      {children}
    </>
  );
}
