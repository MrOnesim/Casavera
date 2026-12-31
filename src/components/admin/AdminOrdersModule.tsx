import { useState } from 'react';
import { Download, Eye } from 'lucide-react';
import { FUNCTIONS_BASE_URL, SUPABASE_ANON_KEY, getAccessToken } from '../../lib/supabase';
import { formatEUR, PAYMENT_STATUS_LABELS, SHIPPING_STATUS_LABELS } from '../../lib/commerce';
import { updateOrderStatusAdmin } from '../../lib/storeService';
import type { OrderRecord, PaymentStatus, ReceiptSubmissionRecord, ShippingStatus } from '../../types';

interface AdminOrdersModuleProps {
  orders: OrderRecord[];
  receipts: ReceiptSubmissionRecord[];
  mode: 'pedidos' | 'pagos' | 'justificantes' | 'clientes' | 'envios';
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AdminOrdersModule({
  orders,
  receipts,
  mode,
  onRefresh,
  onNotify,
}: AdminOrdersModuleProps) {
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [trackingDraft, setTrackingDraft] = useState('');
  const [notesDraft, setNotesDraft] = useState('');
  const [adminComment, setAdminComment] = useState('');
  const [previewUrl, setPreviewUrl] = useState<{ url: string; mime: string; name: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || null;

  const openReceiptSecurely = async (receipt: ReceiptSubmissionRecord, download = false) => {
    try {
      const token = await getAccessToken();
      if (!token) {
        onNotify('Sesión expirada. Vuelve a iniciar sesión.');
        return;
      }
      const res = await fetch(
        `${FUNCTIONS_BASE_URL}/receipt-view?storageKey=${encodeURIComponent(receipt.storageKey)}${download ? '&download=1' : ''}`,
        { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) {
        onNotify('El archivo de justificante no se encontró o no tienes permiso.');
        return;
      }
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      if (download) {
        const a = document.createElement('a');
        a.href = objectUrl;
        a.download = receipt.originalFileName;
        a.click();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 2000);
      } else {
        setPreviewUrl({ url: objectUrl, mime: receipt.mimeType, name: receipt.originalFileName });
      }
    } catch {
      onNotify('Error al recuperar el justificante privado.');
    }
  };

  const applyUpdate = async (
    order: OrderRecord,
    paymentStatus: PaymentStatus,
    shippingStatus: ShippingStatus,
    receiptId?: string,
    deductStock = false
  ) => {
    setSaving(true);
    try {
      await updateOrderStatusAdmin({
        order,
        paymentStatus,
        shippingStatus,
        trackingNumber: trackingDraft || order.trackingNumber,
        internalNotes: notesDraft || order.internalNotes,
        receiptId,
        adminComment,
        deductStock,
      });
      await onRefresh();
      setAdminComment('');
      onNotify(`Pedido ${order.orderCode} actualizado (${PAYMENT_STATUS_LABELS[paymentStatus]}).`);
    } catch {
      onNotify('Error al actualizar el pedido.');
    } finally {
      setSaving(false);
    }
  };

  if (mode === 'clientes') {
    const map = new Map<string, { name: string; email: string; phone: string; city: string; orderCount: number; spent: number }>();
    for (const o of orders) {
      const existing = map.get(o.customerEmail);
      if (existing) {
        existing.orderCount += 1;
        existing.spent += o.total;
      } else {
        map.set(o.customerEmail, {
          name: o.customerName,
          email: o.customerEmail,
          phone: o.customerPhone,
          city: `${o.shippingCity} (${o.shippingProvince})`,
          orderCount: 1,
          spent: o.total,
        });
      }
    }
    const clients = Array.from(map.values());

    return (
      <div className="space-y-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          Clientes
        </p>
        <h2 className="font-serif-display text-3xl font-medium leading-tight text-[#141413]">Directorio de clientes</h2>
        <div className="border border-[#E5E5E0] overflow-x-auto bg-white">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-[#F6F6F4] border-b border-[#E5E5E0] text-[#5A5A56]">
              <tr>
                <th className="py-3 px-4 font-medium">Cliente</th>
                <th className="py-3 px-4 font-medium">Correo</th>
                <th className="py-3 px-4 font-medium">Teléfono</th>
                <th className="py-3 px-4 font-medium">Localidad</th>
                <th className="py-3 px-4 font-medium text-right">Pedidos</th>
                <th className="py-3 px-4 font-medium text-right">Total acumulado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F1EE]">
              {clients.map((c) => (
                <tr key={c.email}>
                  <td className="py-3 px-4 font-medium text-[#141413]">{c.name}</td>
                  <td className="py-3 px-4">{c.email}</td>
                  <td className="py-3 px-4 font-mono">{c.phone}</td>
                  <td className="py-3 px-4">{c.city}</td>
                  <td className="py-3 px-4 text-right tabular-nums">{c.orderCount}</td>
                  <td className="py-3 px-4 text-right tabular-nums font-medium">{formatEUR(c.spent)}</td>
                </tr>
              ))}
              {clients.length === 0 && (
                <tr><td colSpan={6} className="py-10 text-center text-[#5A5A56]">Aún no hay clientes con pedidos registrados.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (mode === 'justificantes') {
    return (
      <div className="space-y-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
            Justificantes
          </p>
          <h2 className="font-serif-display text-3xl font-medium leading-tight text-[#141413]">Justificantes bancarios recibidos</h2>
          <p className="text-xs text-[#5A5A56] mt-0.5">
            Archivos almacenados en directorio privado. Verifica el abono real en tu banco antes de aprobar.
          </p>
        </div>

        <div className="border border-[#E5E5E0] overflow-x-auto bg-white">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-[#F6F6F4] border-b border-[#E5E5E0] text-[#5A5A56]">
              <tr>
                <th className="py-3 px-4 font-medium">Pedido</th>
                <th className="py-3 px-4 font-medium">Fecha pago</th>
                <th className="py-3 px-4 font-medium">Referencia</th>
                <th className="py-3 px-4 font-medium text-right">Importe</th>
                <th className="py-3 px-4 font-medium">Estado</th>
                <th className="py-3 px-4 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F1EE]">
              {receipts.map((rcp) => {
                const parentOrder = orders.find((o) => o.id === rcp.orderId);
                return (
                  <tr key={rcp.id}>
                    <td className="py-3 px-4 font-mono font-medium">{rcp.orderCode}</td>
                    <td className="py-3 px-4">{rcp.transferDate}</td>
                    <td className="py-3 px-4 font-mono">{rcp.transferReference}</td>
                    <td className="py-3 px-4 text-right tabular-nums">{formatEUR(rcp.transferAmount)}</td>
                    <td className="py-3 px-4">{PAYMENT_STATUS_LABELS[rcp.reviewStatus]}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void openReceiptSecurely(rcp, false)}
                          className="inline-flex items-center gap-1 underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                        >
                          <Eye className="w-3.5 h-3.5" /> Ver
                        </button>
                        <button
                          type="button"
                          onClick={() => void openReceiptSecurely(rcp, true)}
                          className="inline-flex items-center gap-1 underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                        >
                          <Download className="w-3.5 h-3.5" /> Descargar
                        </button>
                        {parentOrder && rcp.reviewStatus !== 'pago_confirmado' && (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => void applyUpdate(parentOrder, 'pago_confirmado', parentOrder.shippingStatus === 'pendiente' ? 'preparando' : parentOrder.shippingStatus, rcp.id, parentOrder.paymentStatus !== 'pago_confirmado')}
                            className="px-2.5 py-1 bg-[#141413] text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                          >
                            Aprobar
                          </button>
                        )}
                        {parentOrder && rcp.reviewStatus !== 'pago_rechazado' && (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => void applyUpdate(parentOrder, 'pago_rechazado', parentOrder.shippingStatus, rcp.id, false)}
                            className="px-2.5 py-1 border border-[#B91C1C] text-[#B91C1C] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                          >
                            Rechazar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {receipts.length === 0 && (
                <tr><td colSpan={6} className="py-10 text-center text-[#5A5A56]">No se han recibido justificantes todavía.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {previewUrl && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white max-w-2xl w-full max-h-[85vh] overflow-auto p-6 space-y-4">
              <div className="flex justify-between items-center border-b border-[#E5E5E0] pb-3">
                <p className="text-sm font-semibold">{previewUrl.name}</p>
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(previewUrl.url);
                    setPreviewUrl(null);
                  }}
                  className="text-xs underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                >
                  Cerrar
                </button>
              </div>
              {previewUrl.mime === 'application/pdf' ? (
                <iframe src={previewUrl.url} title={previewUrl.name} className="w-full h-[60vh] border border-[#E5E5E0]" />
              ) : (
                <img src={previewUrl.url} alt={previewUrl.name} className="max-w-full mx-auto" />
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          {mode === 'pagos' ? 'Pagos' : mode === 'envios' ? 'Envíos' : 'Pedidos'}
        </p>
        <h2 className="font-serif-display text-3xl font-medium leading-tight text-[#141413]">
          {mode === 'pagos' ? 'Gestión de pagos' : mode === 'envios' ? 'Gestión de envíos' : 'Gestión de pedidos'}
        </h2>
        <p className="text-xs text-[#5A5A56] mt-0.5 tabular-nums">
          {orders.length} pedidos registrados
        </p>
      </div>

      <div className="border border-[#E5E5E0] overflow-x-auto bg-white">
        <table className="w-full text-xs text-left border-collapse">
          <thead className="bg-[#F6F6F4] border-b border-[#E5E5E0] text-[#5A5A56]">
            <tr>
              <th className="py-3 px-4 font-medium">Código</th>
              <th className="py-3 px-4 font-medium">Cliente</th>
              <th className="py-3 px-4 font-medium text-right">Total</th>
              <th className="py-3 px-4 font-medium">Pago</th>
              <th className="py-3 px-4 font-medium">Entrega</th>
              <th className="py-3 px-4 font-medium">Seguimiento</th>
              <th className="py-3 px-4 font-medium text-right">Detalle</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F1EE]">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-[#F6F6F4]/60">
                <td className="py-3 px-4 font-mono font-medium">{order.orderCode}</td>
                <td className="py-3 px-4">{order.customerName}</td>
                <td className="py-3 px-4 text-right tabular-nums font-medium">{formatEUR(order.total)}</td>
                <td className="py-3 px-4">{PAYMENT_STATUS_LABELS[order.paymentStatus]}</td>
                <td className="py-3 px-4">{SHIPPING_STATUS_LABELS[order.shippingStatus]}</td>
                <td className="py-3 px-4 font-mono text-[#5A5A56]">{order.trackingNumber || '—'}</td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOrderId(order.id);
                      setTrackingDraft(order.trackingNumber || '');
                      setNotesDraft(order.internalNotes || '');
                    }}
                    className="underline text-[#141413] hover:text-[#876E3A] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                  >
                    Gestionar
                  </button>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={7} className="py-10 text-center text-[#5A5A56]">Todavía no se han recibido pedidos.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedOrder && (
        <div className="border border-[#141413] bg-[#F6F6F4] p-6 space-y-4">
          <div className="flex justify-between items-start border-b border-[#E5E5E0] pb-3">
            <div>
              <h3 className="font-serif-display text-2xl font-medium text-[#141413]">{selectedOrder.orderCode}</h3>
              <p className="text-xs text-[#5A5A56]">
                {selectedOrder.customerName} · {selectedOrder.customerEmail} · {selectedOrder.customerPhone}
              </p>
              <p className="text-xs text-[#5A5A56]">
                {selectedOrder.shippingAddress}, {selectedOrder.shippingPostalCode} {selectedOrder.shippingCity} ({selectedOrder.shippingProvince})
              </p>
            </div>
            <button type="button" onClick={() => setSelectedOrderId(null)} className="text-xs underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">
              Cerrar
            </button>
          </div>

          <ul className="text-xs divide-y divide-[#E5E5E0]">
            {selectedOrder.items.map((item) => (
              <li key={item.productId} className="py-2 flex justify-between">
                <span>{item.name} ({item.sku}) × {item.quantity}</span>
                <span className="tabular-nums">{formatEUR(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block mb-1 text-[#5A5A56]">Número de seguimiento</label>
              <input
                value={trackingDraft}
                onChange={(e) => setTrackingDraft(e.target.value)}
                placeholder="Ej. ES-2027-001294"
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0] font-mono"
              />
            </div>
            <div>
              <label className="block mb-1 text-[#5A5A56]">Comentario de validación (visible en correo de rechazo)</label>
              <input
                value={adminComment}
                onChange={(e) => setAdminComment(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block mb-1 text-[#5A5A56]">Notas internas</label>
              <textarea
                rows={2}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void applyUpdate(selectedOrder, 'pago_confirmado', selectedOrder.shippingStatus === 'pendiente' ? 'preparando' : selectedOrder.shippingStatus, undefined, selectedOrder.paymentStatus !== 'pago_confirmado')}
              className="px-4 py-2 bg-[#141413] text-white font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
            >
              Confirmar pago y descontar stock
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void applyUpdate(selectedOrder, 'pago_en_revision', selectedOrder.shippingStatus)}
              className="px-4 py-2 border border-[#141413] bg-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
            >
              Marcar en revisión
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void applyUpdate(selectedOrder, 'pago_rechazado', selectedOrder.shippingStatus)}
              className="px-4 py-2 border border-[#B91C1C] text-[#B91C1C] bg-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
            >
              Rechazar pago
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void applyUpdate(selectedOrder, selectedOrder.paymentStatus, 'enviado')}
              className="px-4 py-2 border border-[#A6894E] text-[#876E3A] bg-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
            >
              Marcar enviado
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void applyUpdate(selectedOrder, selectedOrder.paymentStatus, 'entregado')}
              className="px-4 py-2 border border-[#E5E5E0] bg-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
            >
              Marcar entregado
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void applyUpdate(selectedOrder, selectedOrder.paymentStatus, 'cancelado')}
              className="px-4 py-2 border border-[#E5E5E0] text-[#5A5A56] bg-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
            >
              Cancelar pedido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
