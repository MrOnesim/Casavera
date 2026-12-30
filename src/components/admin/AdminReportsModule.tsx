import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatEUR } from '../../lib/commerce';
import type { Category, OrderRecord, Product, ReceiptSubmissionRecord } from '../../types';

interface AdminReportsModuleProps {
  products: Product[];
  categories: Category[];
  orders: OrderRecord[];
  receipts: ReceiptSubmissionRecord[];
  mode: 'dashboard' | 'informes';
}

export function AdminReportsModule({
  products,
  categories,
  orders,
  receipts,
  mode,
}: AdminReportsModuleProps) {
  const confirmedRevenue = orders
    .filter((o) => o.paymentStatus === 'pago_confirmado')
    .reduce((sum, o) => sum + o.total, 0);

  const pendingVerification = orders.filter(
    (o) => o.paymentStatus === 'justificante_recibido' || o.paymentStatus === 'pago_en_revision'
  ).length;

  const lowStockCount = products.filter((p) => p.stock <= 5).length;

  const byCategory = categories.map((cat) => ({
    name: cat.name.split(' ')[0],
    productos: products.filter((p) => p.categoryId === cat.id).length,
    stockTotal: products.filter((p) => p.categoryId === cat.id).reduce((s, p) => s + p.stock, 0),
  }));

  const statusCounts = [
    { name: 'Pend. pago', cantidad: orders.filter((o) => o.paymentStatus === 'pendiente_de_pago').length },
    { name: 'En revisión', cantidad: pendingVerification },
    { name: 'Confirmado', cantidad: orders.filter((o) => o.paymentStatus === 'pago_confirmado').length },
    { name: 'Rechazado', cantidad: orders.filter((o) => o.paymentStatus === 'pago_rechazado').length },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          <span className="text-[#A6894E]">{mode === 'dashboard' ? 'N°01' : 'N°15'}</span> — {mode === 'dashboard' ? 'Dashboard' : 'Informes'}
        </p>
        <h2 className="font-serif-display text-3xl font-medium leading-tight text-[#141413]">
          {mode === 'dashboard' ? 'Resumen ejecutivo' : 'Informes y estadísticas'}
        </h2>
        <p className="mt-1 text-xs text-[#5A5A56]">Datos en tiempo real de Supabase · Periodo Enero – Abril 2027</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-[#E5E5E0] bg-white">
        <div className="p-5 border-r border-b border-[#E5E5E0]">
          <p className="text-xs text-[#5A5A56]">Ingresos confirmados</p>
          <p className="mt-2 font-serif-display text-[30px] font-medium leading-none text-[#141413] tabular-nums">{formatEUR(confirmedRevenue)}</p>
        </div>
        <div className="p-5 border-r border-b border-[#E5E5E0]">
          <p className="text-xs text-[#5A5A56]">Pedidos totales</p>
          <p className="mt-2 font-serif-display text-[30px] font-medium leading-none text-[#141413] tabular-nums">{orders.length}</p>
        </div>
        <div className="p-5 border-r border-b border-[#E5E5E0]">
          <p className="text-xs text-[#5A5A56]">Justificantes por validar</p>
          <p className="mt-2 font-serif-display text-[30px] font-medium leading-none text-[#876E3A] tabular-nums">{receipts.filter((r) => r.reviewStatus !== 'pago_confirmado' && r.reviewStatus !== 'pago_rechazado').length}</p>
        </div>
        <div className="p-5 border-r border-b border-[#E5E5E0]">
          <p className="text-xs text-[#5A5A56]">Referencias stock bajo</p>
          <p className="mt-2 font-serif-display text-[30px] font-medium leading-none text-[#141413] tabular-nums">{lowStockCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-[#E5E5E0] bg-white p-5">
          <h3 className="font-serif-display text-xl font-medium text-[#141413] mb-4">Unidades en inventario por categoría</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCategory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5A5A56' }} />
                <YAxis tick={{ fontSize: 11, fill: '#5A5A56' }} />
                <Tooltip />
                <Bar dataKey="stockTotal" name="Stock" fill="#141413" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border border-[#E5E5E0] bg-white p-5">
          <h3 className="font-serif-display text-xl font-medium text-[#141413] mb-4">Distribución de pagos</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusCounts}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5A5A56' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5A5A56' }} />
                <Tooltip />
                <Bar dataKey="cantidad" name="Pedidos" fill="#A6894E" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
