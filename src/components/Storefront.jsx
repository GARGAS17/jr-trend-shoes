import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  ShoppingBag,
  X,
  Check,
  ChevronRight,
  ChevronLeft,
  SlidersHorizontal,
  MessageCircle,
  TrendingUp,
  Ruler,
  Tag,
  AlertCircle,
} from 'lucide-react';
import { supabase, normalizeText } from '../lib/supabase.js';
import {
  DEFAULT_SETTINGS,
  CATEGORIES,
  ALL_SIZES,
  COLOR_FILTERS,
  formatCOP,
  formatOrderId,
  formatInstagram,
  getProductVariants,
  getProductSizes,
  getBrandDisplay,
  isVariantAvailable,
  getFirstAvailableVariantIndex,
} from '../lib/helpers.js';
import { BrandLogo, InstagramIcon, ShoeImage } from './BrandLogo.jsx';
import ProductDetailModal from './ProductDetailModal.jsx';
import SizeGuideModal from './SizeGuideModal.jsx';
import CartDrawer from './CartDrawer.jsx';

const CURRENT_YEAR = new Date().getFullYear();

function ProductCard({ product, onOpenDetail }) {
  const variants = getProductVariants(product);
  const [selectedColorIdx, setSelectedColorIdx] = useState(() =>
    getFirstAvailableVariantIndex(variants)
  );
  const activeVariant = variants[selectedColorIdx] || variants[0] || {
    id: 'default',
    colorName: 'Único',
    colorHex: '#18181B',
    imageUrl: '',
  };

  const soldCount = Number(product.sold_count || 0);
  const hasPrice = product.price !== null && Number(product.price) > 0;

  return (
    <article
      className="group flex flex-col bg-white rounded-2xl transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
      onClick={() => onOpenDetail(product, selectedColorIdx)}
    >
      <div className="relative aspect-square w-full bg-[#F5F5F7] rounded-2xl overflow-hidden flex items-center justify-center p-3 sm:p-4">
        <ShoeImage
          src={activeVariant.imageUrl}
          alt={`${product.name} - ${activeVariant.colorName}`}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      <div className="pt-3 pb-2 px-1 flex flex-col flex-1">
        <h3 className="text-sm sm:text-[15px] font-semibold text-neutral-900 leading-snug line-clamp-2 group-hover:text-neutral-600 transition-colors">
          {product.name}
        </h3>

        <div className="mt-1 flex items-baseline justify-between gap-x-2 gap-y-0.5 flex-wrap">
          {hasPrice ? (
            <p className="text-base sm:text-[17px] font-bold text-neutral-950 tracking-tight">
              {formatCOP(product.price)}
            </p>
          ) : (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200/90 text-[11px] font-bold text-amber-900">
              Consultar precio
            </span>
          )}
          <span className="text-[11px] font-medium text-neutral-500 shrink-0">
            {soldCount > 0 ? `${soldCount} ${soldCount === 1 ? 'vendido' : 'vendidos'}` : 'Nuevo'}
          </span>
        </div>

        {variants.length > 0 && (
          <div
            className="mt-2.5 flex items-center gap-1.5 flex-wrap"
            onClick={(e) => e.stopPropagation()}
          >
            {variants.slice(0, 5).map((col, idx) => {
              const available = isVariantAvailable(col);
              return (
                <button
                  key={col.id || idx}
                  type="button"
                  disabled={!available}
                  title={available ? col.colorName : `${col.colorName} (Agotado)`}
                  onClick={() => available && setSelectedColorIdx(idx)}
                  className={`relative w-5 h-5 rounded-full border transition-all overflow-hidden ${
                    !available
                      ? 'opacity-40 cursor-not-allowed border-neutral-300'
                      : selectedColorIdx === idx
                      ? 'ring-2 ring-offset-1 ring-neutral-900 border-neutral-400 scale-105'
                      : 'border-neutral-300 hover:scale-105'
                  }`}
                  style={{ backgroundColor: col.colorHex || '#18181B' }}
                  aria-label={available ? `Color ${col.colorName}` : `Color ${col.colorName} agotado`}
                >
                  {!available && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="w-6 h-[1.5px] bg-red-600 -rotate-45 block" />
                    </span>
                  )}
                </button>
              );
            })}
            <span className="text-[11px] text-neutral-400 ml-1">
              {variants.length} {variants.length === 1 ? 'color' : 'colores'}
            </span>
          </div>
        )}
      </div>
    </article>
  );
}

function FilterContent({
  selectedSizes,
  toggleSize,
  selectedColorFilter,
  setSelectedColorFilter,
  selectedGender,
  setSelectedGender,
  selectedCategory,
  setSelectedCategory,
  onlyPromoEligible,
  setOnlyPromoEligible,
  minPromoPrice,
  onClearAll,
  activeFilterCount,
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-neutral-900">
          Filtros
        </h2>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-semibold text-neutral-500 hover:text-neutral-950 underline"
          >
            Limpiar ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Filtro rápido: Solo pares desde $110.000 */}
      <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200/80">
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyPromoEligible}
            onChange={(e) => setOnlyPromoEligible(e.target.checked)}
            className="mt-0.5 accent-emerald-600 w-4 h-4 rounded"
          />
          <div>
            <span className="block text-xs font-bold text-emerald-950">
              Solo pares desde {formatCOP(minPromoPrice)}
            </span>
            <span className="block text-[11px] text-emerald-800/80 mt-0.5">
              Aplican para descuento por compra múltiple
            </span>
          </div>
        </label>
      </div>

      {/* Género */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2.5">
          Género
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {['Todos', 'Hombre', 'Mujer', 'Unisex'].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setSelectedGender(g)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                selectedGender === g
                  ? 'bg-neutral-950 text-white'
                  : 'bg-[#F5F5F7] text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Estilo / Categoría */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2.5">
          Estilo / Categoría
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {['Todas', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                selectedCategory === cat
                  ? 'bg-neutral-950 text-white'
                  : 'bg-[#F5F5F7] text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Talla CO */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2.5">
          Talla CO
        </h3>
        <div className="grid grid-cols-3 gap-1.5">
          {ALL_SIZES.map((sz) => {
            const active = selectedSizes.includes(sz);
            return (
              <button
                key={sz}
                type="button"
                onClick={() => toggleSize(sz)}
                className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                  active
                    ? 'bg-neutral-950 text-white border-neutral-950'
                    : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-400'
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2.5">
          Color
        </h3>
        <div className="grid grid-cols-4 gap-2">
          {COLOR_FILTERS.map((cf) => {
            const active = selectedColorFilter === cf.id;
            return (
              <button
                key={cf.id}
                type="button"
                onClick={() => setSelectedColorFilter(active ? null : cf.id)}
                className="flex flex-col items-center gap-1 group"
              >
                <span
                  className={`w-7 h-7 rounded-full border flex items-center justify-center transition-transform ${
                    active
                      ? 'ring-2 ring-offset-2 ring-neutral-950 scale-105 border-neutral-400'
                      : 'border-neutral-300 group-hover:scale-105'
                  }`}
                  style={{ backgroundColor: cf.hex }}
                >
                  {active && (
                    <Check
                      className={`w-3.5 h-3.5 ${
                        cf.id === 'blanco' || cf.id === 'beige' ? 'text-neutral-900' : 'text-white'
                      }`}
                    />
                  )}
                </span>
                <span className="text-[10px] text-neutral-600 text-center leading-tight">
                  {cf.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function Storefront({
  products,
  loadingProducts,
  settings = DEFAULT_SETTINGS,
  showToast,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColorFilter, setSelectedColorFilter] = useState(null);
  const [selectedGender, setSelectedGender] = useState('Todos');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [onlyPromoEligible, setOnlyPromoEligible] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [activeProduct, setActiveProduct] = useState(null);
  const [detailColorIdx, setDetailColorIdx] = useState(0);
  const [detailSize, setDetailSize] = useState(null);
  const [detailQty, setDetailQty] = useState(1);

  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [promoModalOpen, setPromoModalOpen] = useState(false);

  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);

  const bestsellersRef = useRef(null);

  const minPromoPrice = Number(settings?.promo_min_price ?? DEFAULT_SETTINGS.promo_min_price);
  const stepDiscount = Number(
    settings?.promo_step_discount ?? DEFAULT_SETTINGS.promo_step_discount
  );
  const reviewPct = Number(settings?.review_discount_pct ?? DEFAULT_SETTINGS.review_discount_pct);
  const ig = formatInstagram(settings?.instagram_handle);
  const waNumber = String(settings?.whatsapp_number || DEFAULT_SETTINGS.whatsapp_number).replace(
    /\D/g,
    ''
  );
  const storeName = settings?.store_name || DEFAULT_SETTINGS.store_name;
  const locationText = settings?.location_text || DEFAULT_SETTINGS.location_text;

  // Listener de rueda del ratón SOLO sobre el área del carrusel Top 10
  useEffect(() => {
    const el = bestsellersRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        const maxScrollLeft = el.scrollWidth - el.clientWidth;
        if (maxScrollLeft > 0) {
          e.preventDefault();
          el.scrollLeft += e.deltaY * 1.1;
        }
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [products]);

  // Modo "Actualizando pedido" desde link enviado al cliente (?editarPedido=...&token=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const orderIdParam = params.get('editarPedido');
    const tokenParam = params.get('token');
    if (!orderIdParam || !tokenParam) return;

    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase.rpc('get_order_for_edit', {
          p_order_id: orderIdParam,
          p_token: tokenParam,
        });
        if (cancelled) return;

        const res = Array.isArray(data) ? data[0] : data;
        if (error || !res?.valid || !res?.order) {
          window.history.replaceState({}, '', window.location.pathname);
          showToast(res?.reason || 'Este enlace para editar tu pedido ya fue usado o expiró');
          return;
        }

        const order = res.order;
        const orderItems = Array.isArray(order.items) ? order.items : [];
        const availableItems = orderItems.filter((it) => !it.outOfStock);
        const removedOutOfStockItems = orderItems.filter((it) => Boolean(it.outOfStock));

        setEditingOrder({
          id: order.id,
          token: tokenParam,
          customerName: order.customer_name || '',
          couponCode: order.coupon_code || null,
          removedOutOfStockItems,
        });

        setCart(
          availableItems.map((it, idx) => ({
            key: `${it.productId || 'item'}-${it.colorName || 'col'}-${it.size || 'sz'}-${idx}`,
            productId: it.productId,
            name: it.name,
            brand: it.brand || '',
            colorName: it.colorName || 'Color',
            colorHex: it.colorHex || '#18181B',
            imageUrl: it.imageUrl || '',
            size: String(it.size || 'Por confirmar'),
            qty: Number(it.qty) || 1,
            price:
              it.price !== null && it.price !== undefined && Number(it.price) > 0
                ? Number(it.price)
                : null,
          }))
        );
      } catch {
        if (!cancelled) {
          window.history.replaceState({}, '', window.location.pathname);
          showToast('No se pudo cargar tu pedido para editar');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [showToast]);

  const scrollBestsellers = (direction) => {
    if (!bestsellersRef.current) return;
    bestsellersRef.current.scrollBy({
      left: direction * 300,
      behavior: 'smooth',
    });
  };

  const publicProducts = useMemo(
    () => products.filter((p) => p.published),
    [products]
  );

  // Marcas dinámicas presentes en el catálogo publicado
  const availableBrands = useMemo(() => {
    const map = new Map();
    publicProducts.forEach((p) => {
      const b = String(p.brand || '').trim();
      if (!b) return;
      const key = normalizeText(b);
      if (!map.has(key)) {
        map.set(key, b);
      }
    });
    return Array.from(map.values());
  }, [publicProducts]);

  // Top 10 más vendidos automático por sold_count
  const top10Bestsellers = useMemo(() => {
    return [...publicProducts]
      .sort((a, b) => Number(b.sold_count || 0) - Number(a.sold_count || 0))
      .slice(0, 10);
  }, [publicProducts]);

  const toggleSize = (sz) => {
    setSelectedSizes((prev) =>
      prev.includes(sz) ? prev.filter((s) => s !== sz) : [...prev, sz]
    );
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedBrand(null);
    setSelectedSizes([]);
    setSelectedColorFilter(null);
    setSelectedGender('Todos');
    setSelectedCategory('Todas');
    setOnlyPromoEligible(false);
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedBrand) count++;
    if (selectedSizes.length > 0) count++;
    if (selectedColorFilter) count++;
    if (selectedGender !== 'Todos') count++;
    if (selectedCategory !== 'Todas') count++;
    if (onlyPromoEligible) count++;
    return count;
  }, [
    selectedBrand,
    selectedSizes,
    selectedColorFilter,
    selectedGender,
    selectedCategory,
    onlyPromoEligible,
  ]);

  const filteredProducts = useMemo(() => {
    const q = normalizeText(searchQuery);
    const colorObj = COLOR_FILTERS.find((c) => c.id === selectedColorFilter);

    let list = publicProducts.filter((p) => {
      const variants = getProductVariants(p);
      const sizes = getProductSizes(p);
      const hasPrice = p.price !== null && Number(p.price) > 0;

      if (q) {
        const haystack = normalizeText(
          `${p.name} ${p.brand} ${p.category} ${variants.map((v) => v.colorName).join(' ')}`
        );
        if (!haystack.includes(q)) return false;
      }

      if (selectedBrand && normalizeText(p.brand) !== normalizeText(selectedBrand)) {
        return false;
      }
      if (selectedGender !== 'Todos' && p.gender !== selectedGender) {
        return false;
      }
      if (selectedCategory !== 'Todas' && p.category !== selectedCategory) {
        return false;
      }
      if (onlyPromoEligible && (!hasPrice || Number(p.price) < minPromoPrice)) {
        return false;
      }
      if (selectedSizes.length > 0 && !selectedSizes.some((s) => sizes.includes(String(s)))) {
        return false;
      }
      if (colorObj) {
        const hasColor = variants.some((v) => {
          const normColor = normalizeText(v.colorName);
          return colorObj.match.some((kw) => normColor.includes(kw));
        });
        if (!hasColor) return false;
      }

      return true;
    });

    if (sortBy === 'bestsellers') {
      list = [...list].sort((a, b) => Number(b.sold_count || 0) - Number(a.sold_count || 0));
    } else if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => {
        const pa = a.price !== null && Number(a.price) > 0 ? Number(a.price) : Number.MAX_SAFE_INTEGER;
        const pb = b.price !== null && Number(b.price) > 0 ? Number(b.price) : Number.MAX_SAFE_INTEGER;
        return pa - pb;
      });
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => {
        const pa = a.price !== null && Number(a.price) > 0 ? Number(a.price) : -1;
        const pb = b.price !== null && Number(b.price) > 0 ? Number(b.price) : -1;
        return pb - pa;
      });
    }

    return list;
  }, [
    publicProducts,
    searchQuery,
    selectedBrand,
    selectedGender,
    selectedCategory,
    onlyPromoEligible,
    minPromoPrice,
    selectedSizes,
    selectedColorFilter,
    sortBy,
  ]);

  const totalCartPairs = useMemo(
    () => cart.reduce((acc, item) => acc + (Number(item.qty) || 1), 0),
    [cart]
  );

  const openProductDetail = (product, colorIdx = 0) => {
    const variants = getProductVariants(product);
    const chosenVariant = variants[colorIdx];
    const resolvedIdx =
      chosenVariant && isVariantAvailable(chosenVariant)
        ? colorIdx
        : getFirstAvailableVariantIndex(variants);
    const sizes = getProductSizes(product);
    setActiveProduct(product);
    setDetailColorIdx(resolvedIdx);
    setDetailSize(sizes.includes('39') ? '39' : sizes[0] || null);
    setDetailQty(1);
  };

  const handleAddToCart = () => {
    if (!activeProduct) return;
    const sizes = getProductSizes(activeProduct);
    if (sizes.length > 0 && !detailSize) {
      showToast('Selecciona una talla antes de agregar');
      return;
    }

    const variants = getProductVariants(activeProduct);
    const chosenVariant = variants[detailColorIdx] || variants[0] || {
      id: 'default',
      colorName: 'Único',
      colorHex: '#18181B',
      imageUrl: '',
    };
    const finalSize = detailSize || 'Por confirmar';
    const cartKey = `${activeProduct.id}-${chosenVariant.id || chosenVariant.colorName}-${finalSize}`;

    setCart((prev) => {
      const existing = prev.find((it) => it.key === cartKey);
      if (existing) {
        return prev.map((it) =>
          it.key === cartKey ? { ...it, qty: it.qty + detailQty } : it
        );
      }
      return [
        ...prev,
        {
          key: cartKey,
          productId: activeProduct.id,
          name: activeProduct.name,
          brand: activeProduct.brand,
          colorName: chosenVariant.colorName || 'Color',
          colorHex: chosenVariant.colorHex || '#18181B',
          imageUrl: chosenVariant.imageUrl || '',
          size: finalSize,
          qty: detailQty,
          price:
            activeProduct.price !== null && Number(activeProduct.price) > 0
              ? Number(activeProduct.price)
              : null,
        },
      ];
    });

    setActiveProduct(null);
    setCartOpen(true);
    showToast(`Agregado: ${activeProduct.name} (Talla ${finalSize})`);
  };

  const updateCartQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((it) => (it.key === key ? { ...it, qty: it.qty + delta } : it))
        .filter((it) => it.qty > 0)
    );
  };

  const removeCartItem = (key) => {
    setCart((prev) => prev.filter((it) => it.key !== key));
  };

  return (
    <div className="min-h-screen bg-white text-neutral-950 flex flex-col">
      {/* 1. BARRA SUPERIOR FIJA (DINÁMICA DE DESCUENTO POR COMPRA MÚLTIPLE) */}
      <div className="sticky top-0 z-40">
        <div className="bg-neutral-950 text-white text-[11px] sm:text-xs py-2 px-3 text-center">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 font-bold text-emerald-400">
              <Tag className="w-3.5 h-3.5" />
              Descuento compra múltiple desde {formatCOP(minPromoPrice)}:
            </span>
            <span className="text-neutral-200">
              2 pares <strong>-{formatCOP(stepDiscount)}</strong> · 3 pares{' '}
              <strong>-{formatCOP(stepDiscount * 2)}</strong> · 4 pares{' '}
              <strong>-{formatCOP(stepDiscount * 3)}</strong>
            </span>
            <button
              type="button"
              onClick={() => setPromoModalOpen(true)}
              className="underline text-emerald-300 hover:text-white font-semibold ml-1"
            >
              ¿Cómo funciona?
            </button>
          </div>
        </div>

        {/* 2. ENCABEZADO Y BUSCADOR (SIN ENLACES A /admin) */}
        <header className="bg-white/95 backdrop-blur-md border-b border-neutral-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={clearAllFilters}
              className="flex items-center gap-2.5 shrink-0"
            >
              <BrandLogo size="md" />
              <div className="text-left leading-none">
                <span className="block text-sm sm:text-base font-black tracking-tight">
                  {storeName}
                </span>
                <span className="hidden sm:block text-[10px] text-neutral-500 font-medium mt-0.5">
                  {locationText}
                </span>
              </div>
            </button>

            {/* Buscador insensible a tildes y mayúsculas */}
            <div className="flex-1 max-w-md relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar modelo, marca o color..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#F5F5F7] focus:bg-white border border-transparent focus:border-neutral-300 rounded-full pl-10 pr-8 py-2 text-xs sm:text-sm outline-none transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-900"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Acciones derecha: Instagram + Guía de tallas + Carrito */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <a
                href={ig.url}
                target="_blank"
                rel="noopener noreferrer"
                title={`Instagram ${ig.handle}`}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-full bg-[#F7F3EC] hover:bg-[#EFE7DA] border border-[#E5DAC8] text-xs font-bold text-[#7C6247] transition-colors"
              >
                <InstagramIcon className="w-3.5 h-3.5" />
                <span className="hidden md:inline">{ig.handle}</span>
              </a>

              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-neutral-100 hover:bg-neutral-200 text-xs font-bold text-neutral-800 transition-colors"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>Guía de tallas</span>
              </button>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="relative flex items-center gap-2 px-3.5 py-2 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">Mi pedido</span>
                {totalCartPairs > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-400 text-neutral-950 text-[10px] font-black flex items-center justify-center">
                    {totalCartPairs}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* BANNER MODO ACTUALIZANDO PEDIDO */}
      {editingOrder && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-amber-950">
            <div className="flex items-start sm:items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
              <p className="leading-snug">
                <strong>
                  Estás actualizando tu pedido {formatOrderId(editingOrder.id)}
                </strong>{' '}
                —{' '}
                {editingOrder.removedOutOfStockItems?.length > 0
                  ? `${editingOrder.removedOutOfStockItems
                      .map((it) => it.name)
                      .join(', ')} no está disponible. Elige otro par del catálogo o confirma solo los que sí tenemos.`
                  : 'Agrega o cambia tus pares y confirma al finalizar.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="shrink-0 self-start sm:self-center px-3.5 py-1.5 rounded-full bg-amber-900 hover:bg-amber-950 text-white font-bold"
            >
              Ver mi pedido ({totalCartPairs})
            </button>
          </div>
        </div>
      )}

      {/* CONTENIDO PRINCIPAL */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 space-y-7 flex-1">
        {/* 3. CARRUSEL DINÁMICO DE LOGOS DE MARCAS */}
        {availableBrands.length > 0 && (
          <section aria-label="Filtrar por marca">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => setSelectedBrand(null)}
                className={`shrink-0 px-4 h-12 rounded-2xl border text-xs font-bold transition-all ${
                  selectedBrand === null
                    ? 'bg-neutral-950 text-white border-neutral-950'
                    : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                }`}
              >
                Todas las marcas
              </button>
              {availableBrands.map((brand) => {
                const active = normalizeText(selectedBrand) === normalizeText(brand);
                const brandUI = getBrandDisplay(brand);
                return (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => setSelectedBrand(active ? null : brand)}
                    className={`shrink-0 px-5 h-12 rounded-2xl border flex items-center justify-center transition-all ${
                      active
                        ? 'bg-neutral-950 text-white border-neutral-950 shadow-sm'
                        : 'bg-white text-neutral-900 border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    <span className={`text-sm ${brandUI.style}`}>{brandUI.label}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* 4. LOS 10 MÁS VENDIDOS */}
        {top10Bestsellers.length > 0 && (
          <section aria-label="Los 10 más vendidos" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-neutral-950" />
                <h2 className="text-base sm:text-lg font-extrabold text-neutral-950">
                  Los 10 más vendidos
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden md:inline text-[11px] text-neutral-400">
                  Desliza con la rueda aquí o usa las flechas
                </span>
                <button
                  type="button"
                  onClick={() => scrollBestsellers(-1)}
                  className="w-8 h-8 rounded-full border border-neutral-200 hover:border-neutral-400 flex items-center justify-center text-neutral-700 transition-colors"
                  aria-label="Desplazar izquierda"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollBestsellers(1)}
                  className="w-8 h-8 rounded-full border border-neutral-200 hover:border-neutral-400 flex items-center justify-center text-neutral-700 transition-colors"
                  aria-label="Desplazar derecha"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={bestsellersRef}
              className="flex gap-3.5 sm:gap-4 overflow-x-auto pb-3 visible-scrollbar"
            >
              {top10Bestsellers.map((prod) => (
                <div key={`top-${prod.id}`} className="w-[170px] sm:w-[215px] shrink-0">
                  <ProductCard product={prod} onOpenDetail={openProductDetail} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. BOTONES RÁPIDOS DE FILTRO EN CELULAR */}
        <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-neutral-950 text-white text-xs font-bold"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filtros {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
          </button>

          <button
            type="button"
            onClick={() => setSizeGuideOpen(true)}
            className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F5F5F7] text-neutral-800 text-xs font-bold"
          >
            <Ruler className="w-3.5 h-3.5" />
            Guía de tallas
          </button>

          <button
            type="button"
            onClick={() => setOnlyPromoEligible((v) => !v)}
            className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-bold border ${
              onlyPromoEligible
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white text-neutral-700 border-neutral-200'
            }`}
          >
            Desde {formatCOP(minPromoPrice)}
          </button>
        </div>

        {/* 6. CATÁLOGO LIMPIO CON BARRA LATERAL EN PC */}
        <section className="flex flex-col lg:flex-row gap-8 items-start">
          <aside className="hidden lg:block w-64 shrink-0 sticky top-[116px] max-h-[calc(100vh-132px)] overflow-y-auto pr-2">
            <FilterContent
              selectedSizes={selectedSizes}
              toggleSize={toggleSize}
              selectedColorFilter={selectedColorFilter}
              setSelectedColorFilter={setSelectedColorFilter}
              selectedGender={selectedGender}
              setSelectedGender={setSelectedGender}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              onlyPromoEligible={onlyPromoEligible}
              setOnlyPromoEligible={setOnlyPromoEligible}
              minPromoPrice={minPromoPrice}
              onClearAll={clearAllFilters}
              activeFilterCount={activeFilterCount}
            />
          </aside>

          <div className="flex-1 w-full min-w-0">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-neutral-950">
                  {selectedBrand ? `Catálogo ${selectedBrand}` : 'Catálogo'}
                </h2>
                <p className="text-xs text-neutral-500">
                  {loadingProducts
                    ? 'Cargando referencias...'
                    : `Mostrando ${filteredProducts.length} ${
                        filteredProducts.length === 1 ? 'referencia' : 'referencias'
                      }`}
                </p>
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-[#F5F5F7] border border-neutral-200 rounded-xl px-3 py-2 text-xs font-bold text-neutral-800 outline-none"
              >
                <option value="featured">Destacados</option>
                <option value="bestsellers">Más vendidos</option>
                <option value="price-asc">Menor precio</option>
                <option value="price-desc">Mayor precio</option>
              </select>
            </div>

            {loadingProducts ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div key={idx} className="space-y-2 animate-pulse">
                    <div className="aspect-square bg-neutral-100 rounded-2xl" />
                    <div className="h-4 bg-neutral-100 rounded w-3/4" />
                    <div className="h-4 bg-neutral-100 rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-[#F5F5F7] rounded-3xl p-10 text-center space-y-3">
                <p className="text-sm font-bold text-neutral-900">
                  {publicProducts.length === 0
                    ? 'Aún no hay referencias publicadas en el catálogo'
                    : 'No encontramos zapatos con esos filtros'}
                </p>
                {activeFilterCount > 0 || searchQuery ? (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="px-4 py-2 rounded-full bg-neutral-950 text-white text-xs font-bold"
                  >
                    Ver todo el catálogo
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onOpenDetail={openProductDetail}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 7. BLOQUE DEDICADO DE REDES SOCIALES (INSTAGRAM + WHATSAPP) */}
        <section
          aria-label="Redes sociales JR Trend Shoes"
          className="rounded-3xl bg-[#F7F3EC] border border-[#E6DAC8] p-5 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
        >
          <div className="flex items-start sm:items-center gap-4">
            <BrandLogo size="lg" />
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#9A7F62]">
                <InstagramIcon className="w-3.5 h-3.5" />
                Conecta con nosotros
              </span>
              <h2 className="text-base sm:text-lg font-extrabold text-neutral-950 mt-0.5">
                Nuevos ingresos y clientes reales en {ig.handle}
              </h2>
              <p className="text-xs text-neutral-600 mt-1 max-w-xl leading-relaxed">
                <strong>{storeName}</strong> · {locationText}. Escríbenos directo por WhatsApp o
                síguenos en Instagram para ver lanzamientos y envíos a todo el país.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto shrink-0">
            <a
              href={ig.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 md:flex-none px-5 py-3 rounded-2xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <InstagramIcon className="w-4 h-4" />
              Seguir en Instagram
            </a>
            <a
              href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                `Hola ${storeName} 👋 Estuve viendo el catálogo y quisiera asesoría con unos zapatos.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 md:flex-none px-5 py-3 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Chatear por WhatsApp
            </a>
          </div>
        </section>
      </main>

      {/* PIE DE PÁGINA LIMPIO */}
      <footer className="border-t border-neutral-100 bg-white mt-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-500">
          <p className="font-semibold text-neutral-700">
            © {CURRENT_YEAR} {storeName} · {locationText}
          </p>
          <div className="flex items-center gap-4">
            <a
              href={ig.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-neutral-950 font-semibold inline-flex items-center gap-1"
            >
              <InstagramIcon className="w-3.5 h-3.5" />
              {ig.handle}
            </a>
            <button
              type="button"
              onClick={() => setSizeGuideOpen(true)}
              className="hover:text-neutral-950 font-semibold"
            >
              Guía de tallas
            </button>
          </div>
        </div>
      </footer>

      {/* BOTTOM SHEET DE FILTROS EN CELULAR */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end lg:hidden"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="bg-white w-full max-h-[85vh] rounded-t-3xl flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between shrink-0">
              <span className="text-sm font-extrabold text-neutral-950">Filtrar calzado</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-2 rounded-full bg-neutral-100"
                aria-label="Cerrar filtros"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto">
              <FilterContent
                selectedSizes={selectedSizes}
                toggleSize={toggleSize}
                selectedColorFilter={selectedColorFilter}
                setSelectedColorFilter={setSelectedColorFilter}
                selectedGender={selectedGender}
                setSelectedGender={setSelectedGender}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                onlyPromoEligible={onlyPromoEligible}
                setOnlyPromoEligible={setOnlyPromoEligible}
                minPromoPrice={minPromoPrice}
                onClearAll={clearAllFilters}
                activeFilterCount={activeFilterCount}
              />
            </div>
            <div className="p-4 border-t border-neutral-100 bg-white shrink-0">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full py-3 rounded-2xl bg-neutral-950 text-white text-xs font-bold"
              >
                Ver {filteredProducts.length} resultados
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DETALLE DEL ZAPATO */}
      <ProductDetailModal
        product={activeProduct}
        colorIdx={detailColorIdx}
        setColorIdx={setDetailColorIdx}
        selectedSize={detailSize}
        setSelectedSize={setDetailSize}
        qty={detailQty}
        setQty={setDetailQty}
        settings={settings}
        onClose={() => setActiveProduct(null)}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
        onAddToCart={handleAddToCart}
      />

      {/* CARRITO ORIENTADO A WHATSAPP */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onClearCart={() => setCart([])}
        editingOrder={editingOrder}
        onOrderUpdated={() => {
          setEditingOrder(null);
          window.history.replaceState({}, '', window.location.pathname);
        }}
        settings={settings}
        showToast={showToast}
      />

      {/* MODAL EXPLICATIVO DE DESCUENTO MÚLTIPLE */}
      {promoModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setPromoModalOpen(false)}
        >
          <div
            className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-neutral-950">
                Descuento por compra múltiple
              </h3>
              <button
                type="button"
                onClick={() => setPromoModalOpen(false)}
                className="p-2 rounded-full bg-neutral-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-neutral-600 leading-relaxed">
              Contando los pares de tu pedido cuyo precio sea igual o superior a{' '}
              <strong>{formatCOP(minPromoPrice)}</strong>:
            </p>

            <div className="space-y-2 text-xs">
              {[
                { pares: `2 pares de ${formatCOP(minPromoPrice)}+`, ahorro: `-${formatCOP(stepDiscount)}` },
                { pares: `3 pares de ${formatCOP(minPromoPrice)}+`, ahorro: `-${formatCOP(stepDiscount * 2)}` },
                { pares: `4 pares de ${formatCOP(minPromoPrice)}+`, ahorro: `-${formatCOP(stepDiscount * 3)}` },
                { pares: '5 pares o más', ahorro: `¡Sigue sumando -${formatCOP(stepDiscount)} por par!` },
              ].map((row, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-2xl bg-[#F5F5F7]"
                >
                  <span className="font-bold text-neutral-800">{row.pares}</span>
                  <span className="font-black text-emerald-700">{row.ahorro}</span>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
              <strong>Bono por reseña ({reviewPct}% OFF):</strong> Al recibir tu pedido, te
              enviaremos un código único por WhatsApp para obtener{' '}
              <strong>{reviewPct}% de descuento</strong> en tu próxima compra.
            </div>

            <button
              type="button"
              onClick={() => setPromoModalOpen(false)}
              className="w-full py-3 rounded-2xl bg-neutral-950 text-white text-xs font-bold"
            >
              Entendido, seguir viendo zapatos
            </button>
          </div>
        </div>
      )}

      {/* MODAL DE GUÍA DE TALLAS */}
      <SizeGuideModal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        initialGender={activeProduct?.gender || 'Hombre'}
        availableSizes={activeProduct ? getProductSizes(activeProduct) : null}
        selectedSize={activeProduct ? detailSize : null}
        onSelectSize={
          activeProduct
            ? (sz) => {
                setDetailSize(sz);
                showToast(`Talla CO ${sz} seleccionada`);
              }
            : null
        }
      />
    </div>
  );
}
