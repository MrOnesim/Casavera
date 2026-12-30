import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Plus, Trash2, UploadCloud } from 'lucide-react';
import { AVAILABILITY_LABELS, computeAvailability, formatEUR } from '../../lib/commerce';
import { deleteProduct, makeSafeId, saveProduct, seedCatalogIfAdmin } from '../../lib/storeService';
import type { Category, Product } from '../../types';

interface AdminProductsModuleProps {
  products: Product[];
  categories: Category[];
  mode: 'productos' | 'inventario';
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const EMPTY_FORM: Product = {
  id: '',
  sku: 'CV-NUE-001',
  name: '',
  brand: 'Casavera',
  model: '',
  categoryId: 'cocina',
  shortDescription: '',
  longDescription: '',
  price: 99,
  previousPrice: undefined,
  stock: 10,
  weightKg: 2,
  dimensions: '',
  availability: 'en_stock',
  published: true,
  featured: false,
  isNew: false,
  isOffer: false,
  imageUrl: '/src/assets/images/cat_cocina_espresso_1798598192692.jpg',
  specs: [],
};

export function AdminProductsModule({
  products,
  categories,
  mode,
  onRefresh,
  onNotify,
}: AdminProductsModuleProps) {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [specInput, setSpecInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${p.name} ${p.sku} ${p.brand || ''}`.toLowerCase().includes(q);
  });

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await seedCatalogIfAdmin();
      await onRefresh();
      onNotify(`Catálogo sincronizado: ${res.products} productos, ${res.categories} categorías y ${res.promotions} promociones.`);
    } catch {
      onNotify('Error al sincronizar el catálogo en Firestore.');
    } finally {
      setSeeding(false);
    }
  };

  const handleTogglePublished = async (product: Product) => {
    try {
      await saveProduct({ ...product, published: !product.published });
      await onRefresh();
      onNotify(`${product.name} ${!product.published ? 'publicado' : 'despublicado'}.`);
    } catch {
      onNotify('No se pudo cambiar el estado de publicación.');
    }
  };

  const handleQuickStock = async (product: Product, newStock: number) => {
    const stock = Math.max(0, Math.round(newStock));
    try {
      await saveProduct({ ...product, stock, availability: computeAvailability(stock) });
      await onRefresh();
      onNotify(`Stock actualizado para ${product.sku}: ${stock} uds.`);
    } catch {
      onNotify('Error al actualizar el inventario.');
    }
  };

  const handleDelete = async (product: Product) => {
    try {
      await deleteProduct(product.id, `${product.sku} — ${product.name}`);
      await onRefresh();
      onNotify(`Producto eliminado: ${product.name}.`);
    } catch {
      onNotify('No se pudo eliminar el producto.');
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name.trim() || !editing.sku.trim() || editing.price <= 0) {
      onNotify('Completa SKU, nombre y un precio mayor que 0 €.');
      return;
    }
    setSaving(true);
    try {
      const parsedSpecs = specInput
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [label, ...rest] = line.split(':');
          return { label: (label || '').trim(), value: rest.join(':').trim() };
        })
        .filter((s) => s.label && s.value);

      await saveProduct({
        ...editing,
        id: editing.id || makeSafeId('prod'),
        specs: parsedSpecs,
      });
      setEditing(null);
      await onRefresh();
      onNotify('Producto guardado correctamente.');
    } catch {
      onNotify('Error al guardar el producto. Verifica el formato del SKU y los campos.');
    } finally {
      setSaving(false);
    }
  };

  const openEditor = (product?: Product) => {
    const base = product ? { ...product } : { ...EMPTY_FORM, categoryId: categories[0]?.id || 'cocina' };
    setEditing(base);
    setSpecInput((base.specs || []).map((s) => `${s.label}: ${s.value}`).join('\n'));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[#141413]">
            {mode === 'inventario' ? 'Control de inventario' : 'Gestión de productos'}
          </h2>
          <p className="text-xs text-[#5A5A56] mt-0.5 tabular-nums">
            {products.length} referencias registradas en base de datos
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeed}
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#141413] bg-white text-xs font-medium text-[#141413] hover:bg-[#F6F6F4] cursor-pointer disabled:opacity-50"
          >
            <UploadCloud className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{seeding ? 'Sincronizando...' : 'Sincronizar catálogo (30)'}</span>
          </button>
          <button
            type="button"
            onClick={() => openEditor()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#141413] text-white text-xs font-medium cursor-pointer hover:bg-[#2a2a27]"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Nuevo producto</span>
          </button>
        </div>
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Filtrar por SKU, nombre o marca..."
        className="w-full max-w-sm px-3.5 py-2 border border-[#E5E5E0] bg-white text-xs focus:outline-none focus:border-[#141413]"
      />

      {editing && (
        <form onSubmit={handleSave} className="border border-[#141413] bg-[#F6F6F4] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E5E0] pb-3">
            <h3 className="text-sm font-semibold text-[#141413]">
              {editing.id ? `Editar ${editing.sku}` : 'Alta de producto'}
            </h3>
            <button type="button" onClick={() => setEditing(null)} className="text-xs underline cursor-pointer">
              Cancelar
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block mb-1 text-[#5A5A56]">SKU (MAYÚSCULAS y guiones)</label>
              <input
                value={editing.sku}
                onChange={(e) => setEditing({ ...editing, sku: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0] font-mono"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block mb-1 text-[#5A5A56]">Nombre comercial</label>
              <input
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0]"
              />
            </div>
            <div>
              <label className="block mb-1 text-[#5A5A56]">Categoría</label>
              <select
                value={editing.categoryId}
                onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block mb-1 text-[#5A5A56]">Precio (€ IVA inc.)</label>
              <input
                type="number"
                step="0.01"
                value={editing.price}
                onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0] tabular-nums"
              />
            </div>
            <div>
              <label className="block mb-1 text-[#5A5A56]">Precio anterior (opcional)</label>
              <input
                type="number"
                step="0.01"
                value={editing.previousPrice ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    previousPrice: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0] tabular-nums"
              />
            </div>
            <div>
              <label className="block mb-1 text-[#5A5A56]">Stock disponible</label>
              <input
                type="number"
                value={editing.stock}
                onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0] tabular-nums"
              />
            </div>
            <div>
              <label className="block mb-1 text-[#5A5A56]">Marca</label>
              <input
                value={editing.brand || ''}
                onChange={(e) => setEditing({ ...editing, brand: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0]"
              />
            </div>
            <div>
              <label className="block mb-1 text-[#5A5A56]">Modelo</label>
              <input
                value={editing.model || ''}
                onChange={(e) => setEditing({ ...editing, model: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block mb-1 text-[#5A5A56]">URL de fotografía</label>
              <input
                value={editing.imageUrl}
                onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0]"
              />
            </div>
            <div>
              <label className="block mb-1 text-[#5A5A56]">Dimensiones</label>
              <input
                value={editing.dimensions || ''}
                onChange={(e) => setEditing({ ...editing, dimensions: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0]"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block mb-1 text-[#5A5A56]">Descripción corta</label>
              <input
                value={editing.shortDescription || ''}
                onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0]"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block mb-1 text-[#5A5A56]">Descripción larga</label>
              <textarea
                rows={2}
                value={editing.longDescription || ''}
                onChange={(e) => setEditing({ ...editing, longDescription: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0]"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block mb-1 text-[#5A5A56]">Características técnicas (una por línea: Etiqueta: Valor)</label>
              <textarea
                rows={3}
                value={specInput}
                onChange={(e) => setSpecInput(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#E5E5E0] font-mono"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-5 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={editing.published} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} />
              Publicado
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={Boolean(editing.featured)} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} />
              Destacado
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={Boolean(editing.isNew)} onChange={(e) => setEditing({ ...editing, isNew: e.target.checked })} />
              Nueva incorporación
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={Boolean(editing.isOffer)} onChange={(e) => setEditing({ ...editing, isOffer: e.target.checked })} />
              Oferta especial
            </label>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-[#141413] text-white text-xs font-medium cursor-pointer"
          >
            {saving ? 'Guardando...' : 'Guardar producto'}
          </button>
        </form>
      )}

      <div className="border border-[#E5E5E0] overflow-x-auto bg-white">
        <table className="w-full text-xs text-left border-collapse">
          <thead className="bg-[#F6F6F4] border-b border-[#E5E5E0] text-[#5A5A56]">
            <tr>
              <th className="py-3 px-4 font-medium">SKU</th>
              <th className="py-3 px-4 font-medium">Producto</th>
              <th className="py-3 px-4 font-medium text-right">Precio</th>
              <th className="py-3 px-4 font-medium text-right">Stock</th>
              <th className="py-3 px-4 font-medium">Disponibilidad</th>
              <th className="py-3 px-4 font-medium">Estado</th>
              <th className="py-3 px-4 font-medium text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F1EE]">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-[#F6F6F4]/60">
                <td className="py-2.5 px-4 font-mono whitespace-nowrap">{p.sku}</td>
                <td className="py-2.5 px-4 font-medium text-[#141413]">{p.name}</td>
                <td className="py-2.5 px-4 text-right tabular-nums whitespace-nowrap">{formatEUR(p.price)}</td>
                <td className="py-2.5 px-4 text-right tabular-nums whitespace-nowrap">
                  {mode === 'inventario' ? (
                    <div className="inline-flex items-center gap-1">
                      <button type="button" onClick={() => handleQuickStock(p, p.stock - 1)} className="px-2 py-0.5 border border-[#E5E5E0] cursor-pointer">-</button>
                      <span className="w-8 text-center">{p.stock}</span>
                      <button type="button" onClick={() => handleQuickStock(p, p.stock + 1)} className="px-2 py-0.5 border border-[#E5E5E0] cursor-pointer">+</button>
                    </div>
                  ) : (
                    p.stock
                  )}
                </td>
                <td className={`py-2.5 px-4 whitespace-nowrap ${p.stock === 0 ? 'text-[#B91C1C]' : p.stock <= 5 ? 'text-[#876E3A]' : 'text-[#5A5A56]'}`}>
                  {AVAILABILITY_LABELS[p.availability]}
                </td>
                <td className="py-2.5 px-4 whitespace-nowrap">
                  {p.published ? 'Publicado' : 'Oculto'}
                </td>
                <td className="py-2.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditor(p)}
                      className="underline text-[#141413] hover:text-[#876E3A] cursor-pointer"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      aria-label={p.published ? `Despublicar ${p.name}` : `Publicar ${p.name}`}
                      onClick={() => handleTogglePublished(p)}
                      className="text-[#5A5A56] hover:text-[#141413] cursor-pointer"
                    >
                      {p.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      aria-label={`Eliminar ${p.name}`}
                      onClick={() => handleDelete(p)}
                      className="text-[#5A5A56] hover:text-[#B91C1C] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center text-[#5A5A56]">
                  No hay productos en Firestore todavía. Pulsa «Sincronizar catálogo (30)» para cargar las 30 referencias iniciales.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
