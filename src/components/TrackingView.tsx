import { useEffect, useState, type FormEvent } from 'react';
import { Search } from 'lucide-react';
import { formatEUR, PAYMENT_STATUS_LABELS, SHIPPING_STATUS_LABELS } from '../lib/commerce';
import { lookupOrderTracking } from '../lib/storeService';
import type { OrderTrackingRecord } from '../types';
import { SEOHead } from './SEOHead';
import { DEFAULT_GENERAL_SETTINGS } from '../lib/commerce';

interface TrackingViewProps {
  initialCode?: string;
}

function formatOrderDate(value: unknown): string {
  if (!value) return 'Reciente';
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

export function TrackingView({ initialCode = '' }: TrackingViewProps) {
  const orgData = {
    name: 'CASAVERA',
    url: 'https://casavera.es',
    logo: 'https://casavera.es/logo.png',
    telephone: DEFAULT_GENERAL_SETTINGS.supportPhone,
    email: DEFAULT_GENERAL_SETTINGS.supportEmail,
    address: {
      streetAddress: DEFAULT_GENERAL_SETTINGS.companyAddress,
      addressLocality: 'Madrid',
      addressRegion: 'Madrid',
      postalCode: '28001',
      addressCountry: 'ES',
    },
  };

  const breadcrumbItems = [
    { name: 'Inicio', url: 'https://casavera.es/' },
    { name: 'Seguimiento de pedido', url: 'https://casavera.es/seguimiento' },
  ];

  const searchAction = {
    target: 'https://casavera.es/catalogo?q={search_term_string}',
    queryInput: 'required name=search_term_string',
  };
  const [codeInput, setCodeInput] = useState(initialCode);
  const [record, setRecord] = useState<OrderTrackingRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');

  const searchOrder = async (rawCode: string) => {
    const clean = rawCode.trim().toUpperCase();
    if (!clean) return;
    setError('');
    setNotFound(false);
    setRecord(null);
    setLoading(true);
    try {
      const found = await lookupOrderTracking(clean);
      if (!found) {
        setNotFound(true);
      } else {
        setRecord(found);
      }
    } catch {
      setError('No se pudo consultar el pedido en este momento.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode) {
      setCodeInput(initialCode);
      void searchOrder(initialCode);
    }
  }, [initialCode]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void searchOrder(codeInput);
  };

  return (
    <main className="max-w-[820px] mx-auto px-5 md:px-10 py-14 md:py-20">
      <SEOHead
        title="Seguimiento de pedido | CASAVERA"
        description="Consulta el estado de tu pedido introduciendo el código único (CV-XXXX-XXXX). Verifica el estado del pago y la entrega."
        canonical="https://casavera.es/seguimiento"
        breadcrumbs={breadcrumbItems}
        organization={orgData}
        searchAction={searchAction}
      />
      <div className="text-center max-w-lg mx-auto mb-10">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          <span className="text-gold-text">—</span> Seguimiento
        </p>
        <h1 className="font-serif-display text-[clamp(2.2rem,5vw,3.4rem)] font-medium leading-[1.05] text-[#141413]">
          Consulta el estado de <em className="italic text-[#876E3A]">tu pedido</em>
        </h1>
        <p className="text-sm text-[#5A5A56] mt-3">
          Introduce el código único de pedido (por ejemplo <span className="font-mono text-[#141413]">CV-2027-XXXXXX</span>) para comprobar el estado del pago y la entrega.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex border border-[#141413] max-w-lg mx-auto mb-10">
        <label htmlFor="track-code" className="sr-only">Código de pedido</label>
        <input
          id="track-code"
          type="text"
          value={codeInput}
          onChange={(e) => setCodeInput(e.target.value)}
          placeholder="CV-2027-XXXXXX"
          className="min-w-0 flex-1 px-4 py-3 text-sm font-mono uppercase focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-[#141413] text-white text-xs font-medium inline-flex items-center gap-2 cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{loading ? 'Buscando...' : 'Consultar'}</span>
        </button>
      </form>

      {error && <p className="text-center text-xs text-[#B91C1C]" role="alert">{error}</p>}
      {notFound && (
        <div className="text-center border border-[#E5E5E0] bg-[#F6F6F4] p-8">
          <p className="text-sm font-medium text-[#141413]">No encontramos ningún pedido con ese código.</p>
          <p className="text-xs text-[#5A5A56] mt-1">Verifica que el identificador coincida con el que recibiste al confirmar tu compra.</p>
        </div>
      )}

      {record && (
        <section className="border border-[#E5E5E0] p-6 md:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E5E0] pb-5">
            <div>
              <p className="text-xs text-[#5A5A56]">Número de pedido</p>
              <p className="font-mono text-xl font-semibold text-[#141413]">{record.orderCode}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs text-[#5A5A56]">Fecha de compra</p>
              <p className="text-sm text-[#141413]">{formatOrderDate(record.createdAt)}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
            <div>
              <p className="text-[#5A5A56] mb-1">Estado del pago</p>
              <p className="text-sm font-semibold text-[#141413]">{PAYMENT_STATUS_LABELS[record.paymentStatus]}</p>
            </div>
            <div>
              <p className="text-[#5A5A56] mb-1">Estado de entrega</p>
              <p className="text-sm font-semibold text-[#141413]">{SHIPPING_STATUS_LABELS[record.shippingStatus]}</p>
            </div>
            <div>
              <p className="text-[#5A5A56] mb-1">Importe total</p>
              <p className="text-sm font-semibold text-[#141413] tabular-nums">{formatEUR(record.total)}</p>
            </div>
          </div>

          {record.trackingNumber && (
            <div className="p-4 bg-[#F6F6F4] border border-[#E5E5E0] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-[#5A5A56]">Número de seguimiento del transportista</span>
              <span className="font-mono font-semibold text-[#141413]">{record.trackingNumber}</span>
            </div>
          )}

          <div>
            <h2 className="text-xs font-semibold text-[#141413] mb-3">Productos del pedido</h2>
            <ul className="divide-y divide-[#F1F1EE] border-t border-[#E5E5E0] text-xs">
              {record.itemsSummary.map((item, idx) => (
                <li key={idx} className="py-3 flex justify-between gap-4">
                  <span>{item.name} × {item.quantity}</span>
                  <span className="tabular-nums font-medium">{formatEUR(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}
