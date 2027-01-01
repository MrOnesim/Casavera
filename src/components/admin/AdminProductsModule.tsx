import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Plus, Trash2, UploadCloud } from 'lucide-react';
import {
  AVAILABILITY_LABELS,
  MAX_PRODUCT_IMAGES,
  MIN_PRODUCT_IMAGES,
  computeAvailability,
  countProductImages,
  formatEUR,
  productImageCountError,
} from '../../lib/commerce';
import {
  deleteProduct,
  deleteProductImage,
  makeSafeId,
  saveProduct,
  seedCatalogIfAdmin,
  uploadProductImage,
  validateProductImage,
} from '../../lib/storeService';
import { INITIAL_PRODUCTS } from '../../data/catalog';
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
  imageUrl: '',
  gallery: [],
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
  const [uploading, setUploading] = useState(false);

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
      onNotify(`Catálogo base actualizado: hasta ${res.products} productos, ${res.categories} categorías y ${res.promotions} promociones añadidos si faltaban. Los productos existentes se conservan.`);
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
    if (!editing.name.trim() || !editing.sku.trim() || !Number.isFinite(editing.price) || editing.price <= 0) {
      onNotify('Completa SKU, nombre y un precio mayor que 0 €.');
      return;
    }
    if (!Number.isFinite(editing.stock) || editing.stock < 0) {
      onNotify('El stock debe ser un número igual o mayor que 0.');
      return;
    }
    if (editing.previousPrice != null && (!Number.isFinite(editing.previousPrice) || editing.previousPrice <= editing.price)) {
      onNotify('El precio anterior debe ser mayor que el precio actual.');
      return;
    }
    if (editing.isOffer && editing.previousPrice == null) {
      onNotify('Para marcar un producto en oferta, indica también su precio anterior.');
      return;
    }
    const imageError = productImageCountError(editing.imageUrl, editing.gallery || []);
    if (imageError) {
      onNotify(imageError);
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
        availability: computeAvailability(editing.stock),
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

  const handleImageFile = async (file: File | undefined, target: 'main' | 'gallery') => {
    if (!file) return;
    const validationError = validateProductImage(file);
    if (validationError) {
      onNotify(validationError);
      return;
    }
    if (target === 'gallery' && editing && countProductImages(editing.imageUrl, editing.gallery || []) >= MAX_PRODUCT_IMAGES) {
      onNotify(`Máximo ${MAX_PRODUCT_IMAGES} imágenes por producto. Quita una antes de añadir otra.`);
      return;
    }
    setUploading(true);
    try {
      const publicUrl = await uploadProductImage(file);
      setEditing((prev) => {
        if (!prev) return prev;
        if (target === 'main') return { ...prev, imageUrl: publicUrl };
        return { ...prev, gallery: [...(prev.gallery || []), publicUrl] };
      });
      onNotify(target === 'main' ? 'Imagen principal subida correctamente.' : 'Imagen de galería añadida.');
    } catch (err) {
      onNotify(
        err instanceof Error ? `Error al subir la imagen: ${err.message}` : 'Error al subir la imagen.'
      );
    } finally {
      setUploading(false);
    }
  };

  const makeMainImage = (index: number) => {
    setEditing((prev) => {
      if (!prev) return prev;
      const gallery = [...(prev.gallery || [])];
      const [next] = gallery.splice(index, 1);
      if (!next) return prev;
      if (prev.imageUrl) gallery.unshift(prev.imageUrl);
      return { ...prev, imageUrl: next, gallery };
    });
  };

  const removeGalleryImage = (index: number) => {
    setEditing((prev) => {
      if (!prev) return prev;
      const gallery = [...(prev.gallery || [])];
      const [removed] = gallery.splice(index, 1);
      if (removed) void deleteProductImage(removed);
      return { ...prev, gallery };
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
            {mode === 'inventario' ? 'Inventario' : 'Catálogo'}
          </p>
          <h2 className="font-serif-display text-3xl font-medium leading-tight text-[#141413]">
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
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#141413] bg-white text-xs font-medium text-[#141413] hover:bg-[#F6F6F4] cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
          >
            <UploadCloud className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{seeding ? 'Sincronizando...' : `Añadir productos base (${INITIAL_PRODUCTS.length})`}</span>
          </button>
          <button
            type="button"
            onClick={() => openEditor()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#141413] text-white text-xs font-medium cursor-pointer hover:bg-[#2a2a27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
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
            <h3 className="font-serif-display text-2xl font-medium leading-tight text-[#141413]">
              {editing.id ? `Editar ${editing.sku}` : 'Alta de producto'}
            </h3>
            <button type="button" onClick={() => setEditing(null)} className="text-xs underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">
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
            <div className="md:col-span-3 space-y-2">
              <label className="block text-[#5A5A56]">Imagen principal</label>
              <div className="flex items-start gap-3">
                {editing.imageUrl ? (
                  <img
                    src={editing.imageUrl}
                    alt="Vista previa de la imagen principal"
                    className="w-16 h-16 object-cover border border-[#E5E5E0] bg-white shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 border border-dashed border-[#E5E5E0] bg-white flex items-center justify-center text-[#5A5A56] shrink-0">
                    —
                  </div>
                )}
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      className={`inline-flex items-center gap-2 px-3 py-2 border border-[#141413] bg-white text-xs cursor-pointer hover:bg-[#F6F6F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] ${uploading ? 'opacity-50 pointer-events-none' : ''}`}
                    >
                      <UploadCloud className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{uploading ? 'Subiendo…' : 'Subir imagen (JPG/PNG/WEBP, máx. 5 MB)'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e) => {
                          void handleImageFile(e.target.files?.[0], 'main');
                          e.target.value = '';
                        }}
                      />
                    </label>
                    <span className="text-[11px] text-[#5A5A56]">o pega una URL directa:</span>
                  </div>
                  <input
                    value={editing.imageUrl}
                    onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                    placeholder="https://… o /images/…"
                    className="w-full px-3 py-2 bg-white border border-[#E5E5E0]"
                  />
                </div>
              </div>

              <label className="block pt-2 text-[#5A5A56]">
                Galería — de {MIN_PRODUCT_IMAGES} a {MAX_PRODUCT_IMAGES} fotos en total incluida la principal ({countProductImages(editing.imageUrl, editing.gallery || [])} actual{countProductImages(editing.imageUrl, editing.gallery || []) === 1 ? '' : 'es'})
              </label>
              <div className="flex flex-wrap gap-2">
                {(editing.gallery || []).map((g, i) => (
                  <div key={`${g}-${i}`} className="relative w-20 h-20 border border-[#E5E5E0] bg-white">
                    <img src={g} alt={`Imagen de galería ${i + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      aria-label={`Quitar imagen de galería ${i + 1}`}
                      onClick={() => removeGalleryImage(i)}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#141413] text-white text-xs leading-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                    >
                      ×
                    </button>
                    <button
                      type="button"
                      onClick={() => makeMainImage(i)}
                      className="absolute bottom-0 inset-x-0 bg-[#141413]/75 text-white text-[9px] py-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                    >
                      Principal
                    </button>
                  </div>
                ))}
                <label
                  className={`w-20 h-20 border border-dashed border-[#A6894E] bg-[#F6F6F4] flex items-center justify-center text-[#876E3A] text-xl cursor-pointer hover:bg-[#ECECE8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] ${uploading ? 'opacity-50 pointer-events-none' : ''}`}
                  title="Añadir fotos a la galería"
                >
                  +
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="sr-only"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      for (const f of files) void handleImageFile(f, 'gallery');
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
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
              <input type="checkbox" checked={editing.published} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]" />
              Publicado
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={Boolean(editing.featured)} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]" />
              Destacado
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={Boolean(editing.isNew)} onChange={(e) => setEditing({ ...editing, isNew: e.target.checked })} className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]" />
              Nueva incorporación
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={Boolean(editing.isOffer)} onChange={(e) => setEditing({ ...editing, isOffer: e.target.checked })} className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]" />
              Oferta especial
            </label>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-[#141413] text-white text-xs font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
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
              <th className="py-3 px-4 font-medium">Imagen</th>
              <th className="py-3 px-4 font-medium">Producto</th>
              <th className="py-3 px-4 font-medium text-right">Precio</th>
              <th className="py-3 px-4 font-medium">Promoción</th>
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
                <td className="py-2.5 px-4">
                  <img src={p.imageUrl} alt="" className="h-10 w-10 object-cover bg-[#F6F6F4]" loading="lazy" />
                </td>
                <td className="py-2.5 px-4 font-medium text-[#141413]">{p.name}</td>
                <td className="py-2.5 px-4 text-right tabular-nums whitespace-nowrap">{formatEUR(p.price)}</td>
                <td className="py-2.5 px-4 whitespace-nowrap">
                  {p.isOffer && p.previousPrice && p.previousPrice > p.price ? (
                    <span className="font-medium text-[#876E3A]">Oferta · antes {formatEUR(p.previousPrice)}</span>
                  ) : '—'}
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums whitespace-nowrap">
                  {mode === 'inventario' ? (
                    <div className="inline-flex items-center gap-1">
                      <button type="button" onClick={() => handleQuickStock(p, p.stock - 1)} className="px-2 py-0.5 border border-[#E5E5E0] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">-</button>
                      <span className="w-8 text-center">{p.stock}</span>
                      <button type="button" onClick={() => handleQuickStock(p, p.stock + 1)} className="px-2 py-0.5 border border-[#E5E5E0] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">+</button>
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
                      className="underline text-[#141413] hover:text-[#876E3A] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      aria-label={p.published ? `Despublicar ${p.name}` : `Publicar ${p.name}`}
                      onClick={() => handleTogglePublished(p)}
                      className="text-[#5A5A56] hover:text-[#141413] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                    >
                      {p.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      aria-label={`Eliminar ${p.name}`}
                      onClick={() => handleDelete(p)}
                      className="text-[#5A5A56] hover:text-[#B91C1C] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} className="py-10 text-center text-[#5A5A56]">
                  No hay productos en la base de datos todavía. Pulsa «Añadir productos base» para cargar las referencias iniciales o crea el primero con «Nuevo producto».
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
