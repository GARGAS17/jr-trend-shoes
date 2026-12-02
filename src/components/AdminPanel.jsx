import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ShieldCheck,
  ArrowLeft,
  LogOut,
  Wand2,
  Package,
  BarChart3,
  Upload,
  Sparkles,
  Eye,
  EyeOff,
  Trash2,
  ArrowLeftRight,
  AlertCircle,
  Search,
  X,
  Clock,
  Pencil,
  Check,
  MessageCircle,
  Truck,
  DollarSign,
  CheckCircle2,
  Save,
  Loader2,
  Lock,
  Settings,
  Copy,
  Link2,
  Palette,
} from 'lucide-react';
import {
  supabase,
  normalizeText,
  compressShoeImage,
  uploadShoeImage,
} from '../lib/supabase.js';
import {
  DEFAULT_SETTINGS,
  CATEGORIES,
  GENDERS,
  ALL_SIZES,
  SIZE_TEMPLATES,
  ORDER_STATUS_META,
  formatCOP,
  formatOrderId,
  formatOrderDate,
  formatInstagram,
  generateCouponCode,
  getProductVariants,
  getProductSizes,
  isVariantAvailable,
  resolveOrderCouponPct,
  calculateOrderSummary,
  buildQuoteWhatsAppMessage,
  buildReviewWhatsAppMessage,
  buildVariantChangeWhatsAppMessage,
  buildOutOfStockLinkWhatsAppMessage,
  buildRemovedItemWhatsAppMessage,
} from '../lib/helpers.js';
import { BrandLogo, ShoeImage, InstagramIcon } from './BrandLogo.jsx';

function AdminProductCard({
  product,
  allProducts,
  settings,
  onSaveProduct,
  onPublishWithPrice,
  onPublishAsQuote,
  onUnpublish,
  onDeleteProduct,
  onMoveVariant,
  onToggleVariantAvailability,
  showToast,
}) {
  const [name, setName] = useState(product.name || '');
  const [brand, setBrand] = useState(product.brand || '');
  const [price, setPrice] = useState(product.price ?? '');
  const [category, setCategory] = useState(product.category || 'Urbanos');
  const [gender, setGender] = useState(product.gender || 'Unisex');
  const [sizes, setSizes] = useState(() => getProductSizes(product));
  const [movingVariantId, setMovingVariantId] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(product.name || '');
    setBrand(product.brand || '');
    setPrice(product.price ?? '');
    setCategory(product.category || 'Urbanos');
    setGender(product.gender || 'Unisex');
    setSizes(getProductSizes(product));
  }, [product]);

  const variants = getProductVariants(product);
  const allVariantsUnavailable =
    variants.length > 0 && variants.every((v) => !isVariantAvailable(v));
  const numericPrice = price === '' || price === null ? null : Number(price);
  const hasValidPrice = numericPrice !== null && numericPrice > 0;
  const isPublished = Boolean(product.published);
  const minPromoPrice = Number(settings?.promo_min_price ?? DEFAULT_SETTINGS.promo_min_price);

  const isDirty = useMemo(() => {
    const origSizes = getProductSizes(product).join(',');
    const curSizes = [...sizes].sort((a, b) => Number(a) - Number(b)).join(',');
    const origPrice = product.price === null || product.price === undefined ? '' : String(product.price);
    const curPrice = price === '' || price === null ? '' : String(price);
    return (
      name !== (product.name || '') ||
      brand !== (product.brand || '') ||
      curPrice !== origPrice ||
      category !== (product.category || 'Urbanos') ||
      gender !== (product.gender || 'Unisex') ||
      curSizes !== origSizes
    );
  }, [name, brand, price, category, gender, sizes, product]);

  const buildUpdatedFields = () => ({
    name: name.trim() || product.name,
    brand: brand.trim() || product.brand,
    price: hasValidPrice ? Math.round(numericPrice) : null,
    category,
    gender,
    sizes: [...sizes].map(String).sort((a, b) => Number(a) - Number(b)),
  });

  const toggleSize = (sz) => {
    setSizes((prev) =>
      prev.includes(sz)
        ? prev.filter((s) => s !== sz)
        : [...prev, sz].sort((a, b) => Number(a) - Number(b))
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveProduct(product.id, buildUpdatedFields());
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className={`bg-white rounded-3xl p-4 sm:p-5 border transition-all shadow-sm ${
        isPublished
          ? 'border-neutral-200/80'
          : 'border-amber-300/90 ring-1 ring-amber-200/60'
      }`}
    >
      <div className="flex flex-col lg:flex-row gap-5">
        {/* Vista previa + Variantes */}
        <div className="lg:w-72 shrink-0 space-y-3">
          <div className="aspect-[4/3] bg-[#F5F5F7] rounded-2xl p-3 flex items-center justify-center relative overflow-hidden">
            <ShoeImage
              src={variants[0]?.imageUrl}
              alt={name}
              className="w-full h-full object-contain"
            />
            <span
              className={`absolute top-2.5 left-2.5 text-[10px] font-bold px-2.5 py-1 rounded-full ${
                isPublished && hasValidPrice
                  ? 'bg-emerald-600 text-white'
                  : isPublished && !hasValidPrice
                  ? 'bg-amber-500 text-white'
                  : 'bg-amber-100 text-amber-900 border border-amber-300'
              }`}
            >
              {isPublished
                ? hasValidPrice
                  ? 'Publicado'
                  : 'Publicado · Consultar precio'
                : 'Borrador (Oculto)'}
            </span>
            {isPublished && (
              <span className="absolute bottom-2.5 right-2.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-950/80 text-white">
                {product.sold_count || 0} vendidos
              </span>
            )}
          </div>

          <div>
            <p className="text-[11px] font-bold text-neutral-500 uppercase mb-1.5">
              Variantes de color ({variants.length})
            </p>
            <div className="space-y-1.5">
              {variants.map((v, idx) => {
                const vid = v.id || String(idx);
                const isMoving = movingVariantId === vid;
                const available = isVariantAvailable(v);
                return (
                  <div
                    key={vid}
                    className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs ${
                      available ? 'bg-[#F5F5F7]' : 'bg-amber-50/70 border border-amber-200/70'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-white overflow-hidden shrink-0 flex items-center justify-center">
                      <ShoeImage
                        src={v.imageUrl}
                        alt={v.colorName}
                        className={`w-full h-full object-contain ${available ? '' : 'opacity-50'}`}
                      />
                    </div>
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-neutral-300 shrink-0"
                      style={{ backgroundColor: v.colorHex || '#18181B' }}
                    />
                    <span
                      className={`font-semibold truncate flex-1 ${
                        available ? 'text-neutral-800' : 'line-through text-neutral-400'
                      }`}
                    >
                      {v.colorName}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleVariantAvailability(product.id, idx)}
                      title="Cambiar disponibilidad en tienda"
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-colors shrink-0 ${
                        available
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-red-100 text-red-700 hover:bg-red-200'
                      }`}
                    >
                      {available ? 'Disponible' : 'Agotado'}
                    </button>
                    {allProducts.length > 1 && (
                      <button
                        type="button"
                        title="Mover color a otro zapato"
                        onClick={() => setMovingVariantId(isMoving ? null : vid)}
                        className="p-1 rounded-lg hover:bg-neutral-200 text-neutral-500"
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {allVariantsUnavailable && isPublished && (
              <div className="mt-2 p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-[11px] text-amber-950 space-y-1.5">
                <p className="font-bold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  Todos los colores están agotados
                </p>
                <button
                  type="button"
                  onClick={() => onUnpublish(product.id, buildUpdatedFields())}
                  className="w-full py-1.5 rounded-lg bg-amber-900 hover:bg-amber-950 text-white font-bold text-[11px]"
                >
                  Ocultar modelo de la tienda
                </button>
              </div>
            )}

            {movingVariantId && (
              <div className="mt-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5">
                <p className="text-[11px] font-bold text-amber-950">
                  Mover esta variante a otro modelo:
                </p>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      onMoveVariant(product.id, movingVariantId, e.target.value);
                      setMovingVariantId(null);
                    }
                  }}
                  className="w-full bg-white border border-amber-300 rounded-lg px-2 py-1 text-xs font-semibold"
                >
                  <option value="">Selecciona destino...</option>
                  {allProducts
                    .filter((other) => other.id !== product.id)
                    .map((other) => (
                      <option key={other.id} value={other.id}>
                        {other.name}
                      </option>
                    ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Formulario editable */}
        <div className="flex-1 flex flex-col justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">
                Nombre del modelo
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#F5F5F7] focus:bg-white focus:ring-2 focus:ring-neutral-900 rounded-xl px-3 py-2 text-sm font-semibold outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase mb-1 flex items-center justify-between">
                <span className={hasValidPrice ? 'text-neutral-500' : 'text-amber-700'}>
                  Precio (COP) · Vacío = Consultar
                </span>
                {hasValidPrice && numericPrice >= minPromoPrice && (
                  <span className="text-[10px] text-emerald-700 normal-case font-bold">
                    Aplica promo {formatCOP(minPromoPrice)}+
                  </span>
                )}
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                placeholder="Vacío = Consultar precio"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={`w-full rounded-xl px-3 py-2 text-sm font-bold outline-none transition-all ${
                  hasValidPrice
                    ? 'bg-[#F5F5F7] focus:bg-white focus:ring-2 focus:ring-neutral-900 text-neutral-950'
                    : 'bg-amber-50 border border-amber-300 focus:ring-2 focus:ring-amber-500 text-amber-950 placeholder:text-amber-700/70'
                }`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">
                Marca
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Ej: Nike, Adidas, New Balance..."
                className="w-full bg-[#F5F5F7] focus:bg-white focus:ring-2 focus:ring-neutral-900 rounded-xl px-3 py-2 text-xs font-bold outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">
                  Género
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full bg-[#F5F5F7] rounded-xl px-2.5 py-2 text-xs font-bold outline-none"
                >
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">
                  Categoría
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[#F5F5F7] rounded-xl px-2.5 py-2 text-xs font-bold outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Tallas y plantillas rápidas */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-bold uppercase text-neutral-500">
                Tallas disponibles (CO)
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setSizes([...SIZE_TEMPLATES.hombre])}
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
                >
                  Hombre 37-42
                </button>
                <button
                  type="button"
                  onClick={() => setSizes([...SIZE_TEMPLATES.dama])}
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
                >
                  Dama 35-39
                </button>
                <button
                  type="button"
                  onClick={() => setSizes([...SIZE_TEMPLATES.unisex])}
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
                >
                  Unisex 35-42
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ALL_SIZES.map((sz) => {
                const active = sizes.includes(sz);
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => toggleSize(sz)}
                    className={`w-9 h-8 rounded-lg text-xs font-bold border transition-colors ${
                      active
                        ? 'bg-neutral-950 text-white border-neutral-950'
                        : 'bg-white text-neutral-400 border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Barra inferior de publicación y guardado */}
          <div className="pt-3 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {!hasValidPrice ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {isPublished
                    ? 'Visible como "Consultar precio"'
                    : 'Sin precio: puedes publicar para cotizar'}
                </span>
              ) : (
                <span className="text-xs text-neutral-500">
                  Precio:{' '}
                  <strong className="text-neutral-900">{formatCOP(numericPrice)}</strong> ·
                  Vendidos: <strong className="text-emerald-700">{product.sold_count || 0}</strong>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isDirty && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSave}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 bg-neutral-900 hover:bg-neutral-800 text-white"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? 'Guardando...' : 'Guardar cambios'}
                </button>
              )}

              <button
                type="button"
                onClick={() => onDeleteProduct(product.id, product.name)}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-neutral-500 hover:text-red-600 hover:bg-red-50 transition-colors inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Eliminar
              </button>

              {isPublished ? (
                <button
                  type="button"
                  onClick={() => onUnpublish(product.id, buildUpdatedFields())}
                  className="px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 transition-all"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  Ocultar (Borrador)
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (sizes.length === 0) {
                        showToast('Selecciona al menos una talla antes de publicar');
                        return;
                      }
                      onPublishAsQuote(product.id, buildUpdatedFields());
                    }}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 transition-all"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Publicar como &quot;Consultar precio&quot;
                  </button>
                  <button
                    type="button"
                    disabled={!hasValidPrice}
                    onClick={() => {
                      if (!hasValidPrice) {
                        showToast('Ingresa un precio mayor a $0');
                        return;
                      }
                      if (sizes.length === 0) {
                        showToast('Selecciona al menos una talla antes de publicar');
                        return;
                      }
                      onPublishWithPrice(product.id, buildUpdatedFields());
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
                      hasValidPrice
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                        : 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Publicar con precio
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminPanel({
  products,
  setProducts,
  settings = DEFAULT_SETTINGS,
  onSettingsUpdated,
  onReloadProducts,
  onBackToStore,
  showToast,
}) {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState('orders'); // 'catalog' | 'orders' | 'metrics'
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Catálogo e Importador IA
  const [catalogFilter, setCatalogFilter] = useState('drafts');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // Pedidos WhatsApp
  const [orderFilter, setOrderFilter] = useState('all');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [editingOrderNameId, setEditingOrderNameId] = useState(null);
  const [editingOrderNameValue, setEditingOrderNameValue] = useState('');
  const [quoteInputs, setQuoteInputs] = useState({});
  const [quoteSyncCatalog, setQuoteSyncCatalog] = useState({});
  const [busyOrderId, setBusyOrderId] = useState(null);

  // Escenarios de agotados / edición en pedidos
  const [variantEditor, setVariantEditor] = useState(null);
  // { orderId, itemIndex, selectedVariantIdx, selectedSize, markOldColorUnavailable, removeOldSize }
  const [variantChangeFeedback, setVariantChangeFeedback] = useState({});
  // { [orderId]: { oldItem, newItem } }
  const [outOfStockModal, setOutOfStockModal] = useState(null);
  // { order, itemIndex, hideProduct, generatedUrl }
  const [removeItemModal, setRemoveItemModal] = useState(null);
  // { order, itemIndex }
  const [removedItemFeedback, setRemovedItemFeedback] = useState({});
  // { [orderId]: removedItem }

  // Configuración store_settings
  const [settingsForm, setSettingsForm] = useState({ ...DEFAULT_SETTINGS, ...settings });
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setSettingsForm({ ...DEFAULT_SETTINGS, ...settings });
  }, [settings]);

  // Autenticación Supabase Auth
  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data?.session || null);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession || null);
      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const loadOrders = async () => {
    setLoadingOrders(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setOrders(Array.isArray(data) ? data : []);
    } catch {
      showToast('Error al cargar los pedidos desde Supabase');
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (session) {
      loadOrders();
      onReloadProducts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (error) throw error;
      setSession(data.session);
      showToast('Sesión iniciada correctamente');
    } catch (err) {
      setLoginError(err?.message || 'Credenciales incorrectas');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setOrders([]);
    showToast('Sesión cerrada');
  };

  // --- Métricas reales únicamente sobre pedidos cobrados ---
  const paidOrders = useMemo(
    () => orders.filter((o) => o.status === 'cobrado'),
    [orders]
  );

  const totalRevenue = useMemo(
    () => paidOrders.reduce((acc, o) => acc + Number(o.total || 0), 0),
    [paidOrders]
  );

  const totalPaidPairs = useMemo(
    () =>
      paidOrders.reduce((acc, o) => {
        const items = Array.isArray(o.items) ? o.items : [];
        return acc + items.reduce((s, it) => s + Number(it.qty || 1), 0);
      }, 0),
    [paidOrders]
  );

  const pendingQuoteCount = useMemo(
    () => orders.filter((o) => o.status === 'por_cotizar').length,
    [orders]
  );

  const inProgressOrdersCount = useMemo(
    () =>
      orders.filter((o) =>
        ['por_cotizar', 'por_confirmar', 'confirmado', 'encargado'].includes(o.status)
      ).length,
    [orders]
  );

  const reviewSentCount = useMemo(
    () => orders.filter((o) => Boolean(o.review_sent)).length,
    [orders]
  );

  const topRankingProducts = useMemo(
    () =>
      [...products]
        .filter((p) => p.published)
        .sort((a, b) => Number(b.sold_count || 0) - Number(a.sold_count || 0))
        .slice(0, 6),
    [products]
  );

  // --- Catálogo ---
  const draftProducts = useMemo(() => products.filter((p) => !p.published), [products]);
  const publishedProducts = useMemo(() => products.filter((p) => p.published), [products]);

  const visibleCatalogProducts = useMemo(() => {
    const base =
      catalogFilter === 'drafts'
        ? draftProducts
        : catalogFilter === 'published'
        ? publishedProducts
        : products;
    const q = normalizeText(catalogSearch);
    if (!q) return base;
    return base.filter((p) =>
      normalizeText(`${p.name} ${p.brand} ${p.category}`).includes(q)
    );
  }, [catalogFilter, draftProducts, publishedProducts, products, catalogSearch]);

  // --- Importador masivo con IA (Gemini 2.5 Flash + Supabase Storage + Agrupación) ---
  const handleFilesSelected = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      showToast('Selecciona una o más imágenes válidas');
      return;
    }

    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData?.session?.access_token;
    if (!accessToken) {
      showToast('Tu sesión expiró. Inicia sesión de nuevo.');
      return;
    }

    setIsAnalyzing(true);
    let createdCount = 0;
    let groupedCount = 0;
    let errorCount = 0;

    // Copia local mutable para agrupar también fotos dentro del mismo lote
    const workingProducts = [...products];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setUploadProgressText(`Procesando foto ${i + 1} de ${files.length} (comprimiendo, IA y Storage)...`);
        try {
          const compressed = await compressShoeImage(file, 900, 0.82);

          const aiRes = await fetch('/api/analyze-shoe', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({
              imageBase64: compressed.base64,
              mimeType: compressed.mimeType,
            }),
          });

          if (!aiRes.ok) {
            throw new Error(`Error IA (${aiRes.status})`);
          }

          const ai = await aiRes.json();
          const brand = String(ai.brand || 'Otra').trim();
          const model = String(ai.model || 'Modelo').trim();
          const fullName = normalizeText(model).startsWith(normalizeText(brand))
            ? model
            : `${brand} ${model}`.trim();

          const imageUrl = await uploadShoeImage(compressed.blob, fullName);

          const newVariant = {
            id: `v-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            colorName: ai.colorName || 'Combinado',
            colorHex: ai.colorHex || '#18181B',
            imageUrl,
          };

          const groupKey = normalizeText(`${brand} ${model}`);
          const existingIdx = workingProducts.findIndex((p) => {
            const pKeyName = normalizeText(p.name);
            const pKeyCombined = normalizeText(
              `${p.brand || ''} ${String(p.name || '').replace(new RegExp(`^${p.brand || ''}\\s*`, 'i'), '')}`
            );
            return pKeyName === groupKey || pKeyCombined === groupKey;
          });

          if (existingIdx >= 0) {
            const target = workingProducts[existingIdx];
            const nextVariants = [...getProductVariants(target), newVariant];
            const { data: updatedRow, error: updateErr } = await supabase
              .from('products')
              .update({ variants: nextVariants })
              .eq('id', target.id)
              .select()
              .single();

            if (updateErr) throw updateErr;
            workingProducts[existingIdx] = updatedRow;
            groupedCount++;
          } else {
            const defaultSizes =
              ai.gender === 'Hombre'
                ? [...SIZE_TEMPLATES.hombre]
                : ai.gender === 'Mujer'
                ? [...SIZE_TEMPLATES.dama]
                : [...SIZE_TEMPLATES.unisex];

            const { data: insertedRow, error: insertErr } = await supabase
              .from('products')
              .insert({
                brand,
                name: fullName,
                price: null,
                category: CATEGORIES.includes(ai.category) ? ai.category : 'Urbanos',
                gender: GENDERS.includes(ai.gender) ? ai.gender : 'Unisex',
                published: false,
                sold_count: 0,
                sizes: defaultSizes,
                variants: [newVariant],
                reviews: [],
              })
              .select()
              .single();

            if (insertErr) throw insertErr;
            workingProducts.unshift(insertedRow);
            createdCount++;
          }
        } catch {
          errorCount++;
        }
      }

      setProducts(workingProducts);
      setCatalogFilter('drafts');

      if (errorCount > 0 && createdCount === 0 && groupedCount === 0) {
        showToast('No se pudieron procesar las imágenes. Verifica la configuración de API/Storage.');
      } else {
        showToast(
          `IA lista: ${createdCount} modelo(s) nuevo(s), ${groupedCount} color(es) agrupado(s)${
            errorCount > 0 ? ` (${errorCount} con error)` : ''
          }`
        );
      }
    } finally {
      setIsAnalyzing(false);
      setUploadProgressText('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // --- CRUD Productos ---
  const handleSaveProduct = async (productId, fields) => {
    try {
      const { data, error } = await supabase
        .from('products')
        .update(fields)
        .eq('id', productId)
        .select()
        .single();
      if (error) throw error;
      setProducts((prev) => prev.map((p) => (p.id === productId ? data : p)));
      showToast('Cambios guardados');
    } catch {
      showToast('No se pudieron guardar los cambios');
    }
  };

  const handlePublishWithPrice = async (productId, fields) => {
    try {
      const { data, error } = await supabase
        .from('products')
        .update({ ...fields, published: true })
        .eq('id', productId)
        .select()
        .single();
      if (error) throw error;
      setProducts((prev) => prev.map((p) => (p.id === productId ? data : p)));
      showToast(`"${data.name}" publicado por ${formatCOP(data.price)}`);
    } catch {
      showToast('Error al publicar el producto');
    }
  };

  const handlePublishAsQuote = async (productId, fields) => {
    try {
      const { data, error } = await supabase
        .from('products')
        .update({ ...fields, price: null, published: true })
        .eq('id', productId)
        .select()
        .single();
      if (error) throw error;
      setProducts((prev) => prev.map((p) => (p.id === productId ? data : p)));
      showToast(`"${data.name}" publicado como "Consultar precio"`);
    } catch {
      showToast('Error al publicar como Consultar precio');
    }
  };

  const handleUnpublishProduct = async (productId, fields) => {
    try {
      const { data, error } = await supabase
        .from('products')
        .update({ ...fields, published: false })
        .eq('id', productId)
        .select()
        .single();
      if (error) throw error;
      setProducts((prev) => prev.map((p) => (p.id === productId ? data : p)));
      showToast(`"${data.name}" movido a Borradores`);
    } catch {
      showToast('Error al ocultar el producto');
    }
  };

  const handleDeleteProduct = async (productId, productName) => {
    if (!window.confirm(`¿Eliminar "${productName}" del catálogo?`)) return;
    try {
      const { error } = await supabase.from('products').delete().eq('id', productId);
      if (error) throw error;
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      showToast('Producto eliminado');
    } catch {
      showToast('No se pudo eliminar el producto');
    }
  };

  const handleMoveVariant = async (sourceProductId, variantId, targetProductId) => {
    const source = products.find((p) => p.id === sourceProductId);
    const target = products.find((p) => p.id === targetProductId);
    if (!source || !target) return;

    const sourceVariants = getProductVariants(source);
    const movedIdx = sourceVariants.findIndex((v, i) => (v.id || String(i)) === variantId);
    if (movedIdx < 0) return;

    const movedVariant = sourceVariants[movedIdx];
    const remainingSourceVariants = sourceVariants.filter((_, i) => i !== movedIdx);
    const nextTargetVariants = [...getProductVariants(target), movedVariant];

    try {
      const { data: updatedTarget, error: targetErr } = await supabase
        .from('products')
        .update({ variants: nextTargetVariants })
        .eq('id', targetProductId)
        .select()
        .single();
      if (targetErr) throw targetErr;

      if (remainingSourceVariants.length === 0) {
        const { error: delErr } = await supabase
          .from('products')
          .delete()
          .eq('id', sourceProductId);
        if (delErr) throw delErr;
        setProducts((prev) =>
          prev
            .filter((p) => p.id !== sourceProductId)
            .map((p) => (p.id === targetProductId ? updatedTarget : p))
        );
      } else {
        const { data: updatedSource, error: srcErr } = await supabase
          .from('products')
          .update({ variants: remainingSourceVariants })
          .eq('id', sourceProductId)
          .select()
          .single();
        if (srcErr) throw srcErr;
        setProducts((prev) =>
          prev.map((p) => {
            if (p.id === targetProductId) return updatedTarget;
            if (p.id === sourceProductId) return updatedSource;
            return p;
          })
        );
      }
      showToast('Variante movida y agrupada correctamente');
    } catch {
      showToast('No se pudo mover la variante');
    }
  };

  const handleToggleVariantAvailability = async (productId, variantIndex) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    const variants = getProductVariants(prod);
    const target = variants[variantIndex];
    if (!target) return;

    const nextAvailable = !isVariantAvailable(target);
    const nextVariants = variants.map((v, idx) =>
      idx === variantIndex ? { ...v, available: nextAvailable } : v
    );

    try {
      const { data, error } = await supabase
        .from('products')
        .update({ variants: nextVariants })
        .eq('id', productId)
        .select()
        .single();
      if (error) throw error;
      setProducts((prev) => prev.map((p) => (p.id === productId ? data : p)));

      const allExhausted = nextVariants.length > 0 && nextVariants.every((v) => !isVariantAvailable(v));
      if (allExhausted) {
        showToast('Todos los colores quedaron agotados · Considera ocultar este modelo');
      } else {
        showToast(
          nextAvailable
            ? `Color "${target.colorName}" reactivado`
            : `Color "${target.colorName}" marcado como agotado`
        );
      }
    } catch {
      showToast('No se pudo actualizar la disponibilidad del color');
    }
  };

  // --- Pedidos WhatsApp ---
  const filteredOrders = useMemo(() => {
    const q = normalizeText(orderSearchQuery);
    return orders.filter((order) => {
      if (orderFilter !== 'all' && order.status !== orderFilter) return false;
      if (q) {
        const items = Array.isArray(order.items) ? order.items : [];
        const haystack = normalizeText(
          `${order.id} ${order.customer_name} ${items
            .map((i) => `${i.name} ${i.brand || ''}`)
            .join(' ')}`
        );
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [orders, orderFilter, orderSearchQuery]);

  const handleSaveCustomerName = async (orderId) => {
    const trimmed = editingOrderNameValue.trim();
    if (trimmed.length < 2) {
      setEditingOrderNameId(null);
      return;
    }
    try {
      const { data, error } = await supabase
        .from('orders')
        .update({ customer_name: trimmed })
        .eq('id', orderId)
        .select()
        .single();
      if (error) throw error;
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data : o)));
      setEditingOrderNameId(null);
      showToast('Nombre del cliente actualizado');
    } catch {
      showToast('Error al actualizar el nombre');
    }
  };

  const handleAssignOrderItemPrice = async (order, itemIndex, numericPrice, syncCatalog) => {
    const items = Array.isArray(order.items) ? [...order.items] : [];
    const targetItem = items[itemIndex];
    if (!targetItem) return;

    items[itemIndex] = { ...targetItem, price: Math.round(numericPrice) };

    // Conservar porcentaje de cupón si ya tenía uno aplicado
    let couponPct = 0;
    if (order.coupon_code) {
      const prevAfterMulti = Math.max(0, Number(order.subtotal || 0) - Number(order.multi_discount || 0));
      if (prevAfterMulti > 0 && Number(order.coupon_discount || 0) > 0) {
        couponPct = Math.round((Number(order.coupon_discount) / prevAfterMulti) * 100);
      } else {
        couponPct = Number(settings?.review_discount_pct || 2);
      }
    }

    const summary = calculateOrderSummary(items, settings, couponPct);
    const nextStatus =
      order.status === 'por_cotizar' && !summary.has_unquoted_items
        ? 'por_confirmar'
        : order.status;

    setBusyOrderId(order.id);
    try {
      const { data: updatedOrder, error: orderErr } = await supabase
        .from('orders')
        .update({
          items,
          subtotal: summary.subtotal,
          multi_discount: summary.multi_discount,
          coupon_discount: summary.coupon_discount,
          total: summary.total,
          has_unquoted_items: summary.has_unquoted_items,
          status: nextStatus,
        })
        .eq('id', order.id)
        .select()
        .single();
      if (orderErr) throw orderErr;

      setOrders((prev) => prev.map((o) => (o.id === order.id ? updatedOrder : o)));

      if (syncCatalog && targetItem.productId) {
        const { data: updatedProd, error: prodErr } = await supabase
          .from('products')
          .update({ price: Math.round(numericPrice) })
          .eq('id', targetItem.productId)
          .select()
          .single();

        if (!prodErr && updatedProd) {
          setProducts((prev) =>
            prev.map((p) => (p.id === targetItem.productId ? updatedProd : p))
          );
        }
      }

      showToast(
        syncCatalog
          ? `Cotización guardada (${formatCOP(numericPrice)}) y tienda actualizada`
          : `Cotización guardada (${formatCOP(numericPrice)})`
      );
    } catch {
      showToast('No se pudo guardar el precio del pedido');
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleUpdateOrderStatus = async (order, nextStatus) => {
    if (nextStatus === 'cobrado') {
      if (order.has_unquoted_items) {
        showToast('No puedes cobrar un pedido con pares pendientes por cotizar');
        return;
      }

      setBusyOrderId(order.id);
      try {
        const { error } = await supabase.rpc('mark_order_paid', { p_order_id: order.id });
        if (error) throw error;

        await Promise.all([loadOrders(), onReloadProducts()]);
        showToast(`Pedido ${formatOrderId(order.id)} cobrado · Ventas actualizadas`);
      } catch (err) {
        showToast(err?.message || 'Error al marcar el pedido como cobrado');
      } finally {
        setBusyOrderId(null);
      }
      return;
    }

    if (nextStatus === 'cancelado') {
      if (
        !window.confirm(
          `¿Seguro que deseas cancelar el pedido ${formatOrderId(order.id)}? Esta acción no afectará las métricas.`
        )
      ) {
        return;
      }
    }

    setBusyOrderId(order.id);
    try {
      const updatePayload =
        nextStatus === 'cancelado'
          ? { status: 'cancelado', edit_token: null }
          : { status: nextStatus };

      const { data, error } = await supabase
        .from('orders')
        .update(updatePayload)
        .eq('id', order.id)
        .select()
        .single();
      if (error) throw error;
      setOrders((prev) => prev.map((o) => (o.id === order.id ? data : o)));
      showToast(
        `Pedido ${formatOrderId(order.id)} actualizado a ${
          ORDER_STATUS_META[nextStatus]?.label || nextStatus
        }`
      );
    } catch {
      showToast('Error al actualizar el estado del pedido');
    } finally {
      setBusyOrderId(null);
    }
  };

  // --- ESCENARIO 1: Cambiar color / talla ---
  const openVariantEditor = (order, itemIndex) => {
    const item = order.items?.[itemIndex];
    if (!item) return;
    const prod = products.find((p) => p.id === item.productId);
    const variants = getProductVariants(prod);
    const curVarIdx = variants.findIndex(
      (v) => normalizeText(v.colorName) === normalizeText(item.colorName)
    );
    const altVarIdx = variants.findIndex(
      (v, idx) => idx !== curVarIdx && isVariantAvailable(v)
    );

    setVariantEditor({
      orderId: order.id,
      itemIndex,
      selectedVariantIdx: altVarIdx >= 0 ? altVarIdx : Math.max(0, curVarIdx),
      selectedSize: String(item.size || ''),
      markOldColorUnavailable: false,
      removeOldSize: false,
    });
  };

  const handleSaveVariantChange = async (order) => {
    if (!variantEditor || variantEditor.orderId !== order.id) return;
    const items = Array.isArray(order.items) ? [...order.items] : [];
    const oldItem = items[variantEditor.itemIndex];
    if (!oldItem) return;

    const prod = products.find((p) => p.id === oldItem.productId);
    const variants = getProductVariants(prod);
    const chosenVariant = variants[variantEditor.selectedVariantIdx];

    const newItem = {
      ...oldItem,
      colorName: chosenVariant ? chosenVariant.colorName : oldItem.colorName,
      colorHex: chosenVariant ? chosenVariant.colorHex : oldItem.colorHex,
      imageUrl: chosenVariant ? chosenVariant.imageUrl : oldItem.imageUrl,
      size: String(variantEditor.selectedSize || oldItem.size),
    };

    items[variantEditor.itemIndex] = newItem;
    const couponPct = resolveOrderCouponPct(order, settings);
    const summary = calculateOrderSummary(items, settings, couponPct);

    setBusyOrderId(order.id);
    try {
      const { data: updatedOrder, error: orderErr } = await supabase
        .from('orders')
        .update({
          items,
          subtotal: summary.subtotal,
          multi_discount: summary.multi_discount,
          coupon_discount: summary.coupon_discount,
          total: summary.total,
          has_unquoted_items: summary.has_unquoted_items,
        })
        .eq('id', order.id)
        .select()
        .single();
      if (orderErr) throw orderErr;

      setOrders((prev) => prev.map((o) => (o.id === order.id ? updatedOrder : o)));

      if (prod && (variantEditor.markOldColorUnavailable || variantEditor.removeOldSize)) {
        const productPatch = {};
        let nextVariants = variants;
        if (variantEditor.markOldColorUnavailable) {
          nextVariants = variants.map((v) =>
            normalizeText(v.colorName) === normalizeText(oldItem.colorName)
              ? { ...v, available: false }
              : v
          );
          productPatch.variants = nextVariants;
        }
        if (variantEditor.removeOldSize) {
          productPatch.sizes = getProductSizes(prod).filter(
            (sz) => String(sz) !== String(oldItem.size)
          );
        }

        const { data: updatedProd, error: prodErr } = await supabase
          .from('products')
          .update(productPatch)
          .eq('id', prod.id)
          .select()
          .single();

        if (!prodErr && updatedProd) {
          setProducts((prev) => prev.map((p) => (p.id === prod.id ? updatedProd : p)));
          if (
            nextVariants.length > 0 &&
            nextVariants.every((v) => !isVariantAvailable(v))
          ) {
            showToast('Cambio guardado. ¡Alerta! Todos los colores quedaron agotados: considera ocultar el modelo.');
          }
        }
      }

      setVariantChangeFeedback((prev) => ({
        ...prev,
        [order.id]: { oldItem, newItem },
      }));
      setVariantEditor(null);
      showToast('Cambio guardado en el pedido');
    } catch {
      showToast('No se pudo guardar el cambio de color/talla');
    } finally {
      setBusyOrderId(null);
    }
  };

  // --- ESCENARIO 2: Modelo agotado -> Link de edición al cliente ---
  const handleConfirmOutOfStockLink = async () => {
    if (!outOfStockModal) return;
    const { order, itemIndex, hideProduct } = outOfStockModal;
    const items = Array.isArray(order.items) ? [...order.items] : [];
    const targetItem = items[itemIndex];
    if (!targetItem) return;

    const token = crypto.randomUUID();
    items[itemIndex] = { ...targetItem, outOfStock: true };

    setBusyOrderId(order.id);
    try {
      const { data: updatedOrder, error: orderErr } = await supabase
        .from('orders')
        .update({ edit_token: token, items })
        .eq('id', order.id)
        .select()
        .single();
      if (orderErr) throw orderErr;

      setOrders((prev) => prev.map((o) => (o.id === order.id ? updatedOrder : o)));

      if (hideProduct && targetItem.productId) {
        const { data: updatedProd, error: prodErr } = await supabase
          .from('products')
          .update({ published: false })
          .eq('id', targetItem.productId)
          .select()
          .single();
        if (!prodErr && updatedProd) {
          setProducts((prev) =>
            prev.map((p) => (p.id === targetItem.productId ? updatedProd : p))
          );
        }
      }

      const generatedUrl = `${window.location.origin}/?editarPedido=${encodeURIComponent(
        order.id
      )}&token=${encodeURIComponent(token)}`;

      setOutOfStockModal((prev) =>
        prev ? { ...prev, order: updatedOrder, generatedUrl } : null
      );
      showToast('Enlace de actualización generado');
    } catch {
      showToast('No se pudo generar el enlace de cambio');
    } finally {
      setBusyOrderId(null);
    }
  };

  // --- ESCENARIO 3: Quitar par del pedido ---
  const handleConfirmRemoveItem = async () => {
    if (!removeItemModal) return;
    const { order, itemIndex } = removeItemModal;
    const items = Array.isArray(order.items) ? [...order.items] : [];
    const removedItem = items[itemIndex];
    if (!removedItem) return;

    // Si era el último par del pedido, pasar directamente a cancelado
    if (items.length <= 1) {
      setBusyOrderId(order.id);
      try {
        const { data, error } = await supabase
          .from('orders')
          .update({ status: 'cancelado', edit_token: null })
          .eq('id', order.id)
          .select()
          .single();
        if (error) throw error;
        setOrders((prev) => prev.map((o) => (o.id === order.id ? data : o)));
        setRemoveItemModal(null);
        showToast(`Pedido ${formatOrderId(order.id)} cancelado al quitar el último par`);
      } catch {
        showToast('No se pudo cancelar el pedido');
      } finally {
        setBusyOrderId(null);
      }
      return;
    }

    const remainingItems = items.filter((_, idx) => idx !== itemIndex);
    const couponPct = resolveOrderCouponPct(order, settings);
    const summary = calculateOrderSummary(remainingItems, settings, couponPct);
    const nextStatus =
      order.status === 'por_cotizar' && !summary.has_unquoted_items
        ? 'por_confirmar'
        : order.status;

    setBusyOrderId(order.id);
    try {
      const { data: updatedOrder, error } = await supabase
        .from('orders')
        .update({
          items: remainingItems,
          subtotal: summary.subtotal,
          multi_discount: summary.multi_discount,
          coupon_discount: summary.coupon_discount,
          total: summary.total,
          has_unquoted_items: summary.has_unquoted_items,
          status: nextStatus,
        })
        .eq('id', order.id)
        .select()
        .single();
      if (error) throw error;

      setOrders((prev) => prev.map((o) => (o.id === order.id ? updatedOrder : o)));
      setRemovedItemFeedback((prev) => ({
        ...prev,
        [order.id]: removedItem,
      }));
      setRemoveItemModal(null);
      showToast('Par eliminado y totales recalculados');
    } catch {
      showToast('No se pudo quitar el par del pedido');
    } finally {
      setBusyOrderId(null);
    }
  };

  const openWhatsAppWithText = (order, msg) => {
    const phoneDigits = String(order.customer_phone || '').replace(/\D/g, '');
    const waUrl = phoneDigits
      ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleSendReviewCoupon = async (order) => {
    setBusyOrderId(order.id);
    try {
      const couponCode = generateCouponCode();
      const discountPct = Number(settings?.review_discount_pct || 2);

      const { error: couponErr } = await supabase.from('coupons').insert({
        code: couponCode,
        discount_pct: discountPct,
      });
      if (couponErr) throw couponErr;

      const { data: updatedOrder, error: orderErr } = await supabase
        .from('orders')
        .update({ review_sent: true })
        .eq('id', order.id)
        .select()
        .single();
      if (orderErr) throw orderErr;

      setOrders((prev) => prev.map((o) => (o.id === order.id ? updatedOrder : o)));

      const msg = buildReviewWhatsAppMessage({ order, couponCode, settings });
      const phoneDigits = String(order.customer_phone || '').replace(/\D/g, '');
      const waUrl = phoneDigits
        ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(msg)}`
        : `https://wa.me/?text=${encodeURIComponent(msg)}`;

      window.open(waUrl, '_blank', 'noopener,noreferrer');
      showToast(`Cupón ${couponCode} creado y WhatsApp abierto`);
    } catch {
      showToast('No se pudo generar el cupón de reseña');
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleOpenQuoteWhatsApp = (order) => {
    const msg = buildQuoteWhatsAppMessage({ order, settings });
    const phoneDigits = String(order.customer_phone || '').replace(/\D/g, '');
    const waUrl = phoneDigits
      ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  // --- Guardar store_settings ---
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const digits = String(settingsForm.whatsapp_number || '').replace(/\D/g, '');
    if (digits.length < 10) {
      showToast('Ingresa un número de WhatsApp válido (con indicativo 57)');
      return;
    }

    setSavingSettings(true);
    try {
      const payload = {
        id: 1,
        store_name: String(settingsForm.store_name || DEFAULT_SETTINGS.store_name).trim(),
        whatsapp_number: digits.startsWith('57') ? digits : `57${digits}`,
        instagram_handle: String(settingsForm.instagram_handle || DEFAULT_SETTINGS.instagram_handle)
          .trim()
          .replace(/^@+/, ''),
        location_text: String(settingsForm.location_text || DEFAULT_SETTINGS.location_text).trim(),
        promo_min_price: Math.max(0, Number(settingsForm.promo_min_price || 110000)),
        promo_step_discount: Math.max(0, Number(settingsForm.promo_step_discount || 10000)),
        review_discount_pct: Math.max(0, Number(settingsForm.review_discount_pct || 2)),
      };

      const { data, error } = await supabase
        .from('store_settings')
        .upsert(payload)
        .select()
        .single();
      if (error) throw error;

      onSettingsUpdated(data);
      showToast('Configuración de la tienda guardada');
    } catch {
      showToast('No se pudo guardar la configuración');
    } finally {
      setSavingSettings(false);
    }
  };

  // --- Pantalla de carga inicial Auth ---
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] flex items-center justify-center p-4">
        <div className="flex items-center gap-2 text-sm font-bold text-neutral-600">
          <Loader2 className="w-5 h-5 animate-spin" />
          Verificando acceso administrador...
        </div>
      </div>
    );
  }

  // --- Pantalla de Login Supabase Auth ---
  if (!session) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white rounded-3xl p-6 sm:p-7 border border-neutral-200/80 shadow-xl space-y-5">
          <div className="flex flex-col items-center text-center space-y-2">
            <BrandLogo size="lg" />
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
              <Lock className="w-3 h-3" />
              Acceso privado
            </div>
            <h1 className="text-lg font-extrabold text-neutral-950">
              Panel Administrador · {settings.store_name || 'JR Trend Shoes'}
            </h1>
            <p className="text-xs text-neutral-500">
              Inicia sesión con tu cuenta de administrador para gestionar el catálogo y pedidos.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">
                Correo electrónico
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="admin@jrtrendshoes.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full bg-[#F5F5F7] focus:bg-white border border-neutral-200 focus:border-neutral-950 rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">
                Contraseña
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full bg-[#F5F5F7] focus:bg-white border border-neutral-200 focus:border-neutral-950 rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none"
              />
            </div>

            {loginError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-2xl bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {loggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Entrando...
                </>
              ) : (
                'Iniciar sesión'
              )}
            </button>
          </form>

          <button
            type="button"
            onClick={onBackToStore}
            className="w-full py-2 text-xs font-bold text-neutral-500 hover:text-neutral-950 inline-flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver a la tienda pública
          </button>
        </div>
      </div>
    );
  }

  const ig = formatInstagram(settingsForm.instagram_handle);

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-neutral-900 pb-16">
      {/* Encabezado oscuro */}
      <header className="bg-neutral-950 text-white sticky top-0 z-30 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-extrabold truncate">
                Panel Administrador · {settings.store_name || 'JR Trend Shoes'}
              </h1>
              <p className="text-[11px] text-neutral-400 hidden sm:block truncate">
                {session.user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-neutral-950 hover:bg-neutral-200 text-xs font-bold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ver tienda</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title="Cerrar sesión"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cerrar sesión</span>
            </button>
          </div>
        </div>

        {/* Pestañas */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            {
              id: 'catalog',
              label: 'Catálogo e Importador IA',
              icon: Wand2,
              badge: draftProducts.length > 0 ? draftProducts.length : null,
            },
            {
              id: 'orders',
              label: 'Pedidos WhatsApp',
              icon: Package,
              badge: inProgressOrdersCount > 0 ? inProgressOrdersCount : null,
            },
            {
              id: 'metrics',
              label: 'Ventas, Métricas y Config.',
              icon: BarChart3,
              badge: null,
            },
          ].map((tabItem) => {
            const Icon = tabItem.icon;
            const active = activeTab === tabItem.id;
            return (
              <button
                key={tabItem.id}
                type="button"
                onClick={() => setActiveTab(tabItem.id)}
                className={`shrink-0 flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors ${
                  active
                    ? 'border-emerald-400 text-white'
                    : 'border-transparent text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tabItem.label}</span>
                {tabItem.badge !== null && (
                  <span className="px-1.5 py-0.5 rounded-full bg-emerald-500 text-neutral-950 text-[10px] font-black">
                    {tabItem.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* ================================================================ */}
        {/* PESTAÑA 1: CATÁLOGO E IMPORTADOR IA                              */}
        {/* ================================================================ */}
        {activeTab === 'catalog' && (
          <div className="space-y-6">
            {/* Zona de carga masiva */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFilesSelected(e.dataTransfer.files);
              }}
              className={`bg-white rounded-3xl p-6 border-2 border-dashed transition-all ${
                isDragging ? 'border-emerald-500 bg-emerald-50/40' : 'border-neutral-300'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    Importador IA · Gemini 2.5 Flash + Storage WebP
                  </div>
                  <h2 className="text-lg font-extrabold text-neutral-950">
                    Carga masiva de fotos de zapatos
                  </h2>
                  <p className="text-xs text-neutral-500 max-w-2xl">
                    Selecciona varias fotos a la vez: se comprimen a WebP, la IA identifica marca,
                    modelo, color, categoría y género, las sube a Supabase y agrupa automáticamente
                    los colores del mismo modelo en <strong>Borradores</strong>.
                  </p>
                </div>

                <div className="shrink-0">
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => handleFilesSelected(e.target.files)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-5 py-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-60"
                  >
                    <Upload className="w-4 h-4" />
                    {isAnalyzing ? 'Procesando...' : 'Seleccionar fotos'}
                  </button>
                </div>
              </div>

              {isAnalyzing && (
                <div className="mt-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{uploadProgressText || 'Procesando imágenes...'}</span>
                </div>
              )}
            </div>

            {/* Filtros y buscador de catálogo */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {[
                  { id: 'drafts', label: `Borradores (${draftProducts.length})` },
                  { id: 'published', label: `Publicados (${publishedProducts.length})` },
                  { id: 'all', label: `Todos (${products.length})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setCatalogFilter(f.id)}
                    className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                      catalogFilter === f.id
                        ? 'bg-neutral-950 text-white'
                        : 'bg-white text-neutral-700 border border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filtrar catálogo..."
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  className="w-full bg-white border border-neutral-200 rounded-full pl-9 pr-4 py-2 text-xs outline-none focus:border-neutral-950"
                />
              </div>
            </div>

            {visibleCatalogProducts.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-neutral-200/80 space-y-2">
                <Package className="w-8 h-8 text-neutral-300 mx-auto" />
                <p className="text-sm font-bold text-neutral-900">
                  No hay productos en esta vista
                </p>
                <p className="text-xs text-neutral-500">
                  Sube fotos arriba para crear borradores automáticamente con IA.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {visibleCatalogProducts.map((prod) => (
                  <AdminProductCard
                    key={prod.id}
                    product={prod}
                    allProducts={products}
                    settings={settings}
                    onSaveProduct={handleSaveProduct}
                    onPublishWithPrice={handlePublishWithPrice}
                    onPublishAsQuote={handlePublishAsQuote}
                    onUnpublish={handleUnpublishProduct}
                    onDeleteProduct={handleDeleteProduct}
                    onMoveVariant={handleMoveVariant}
                    onToggleVariantAvailability={handleToggleVariantAvailability}
                    showToast={showToast}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* PESTAÑA 2: PEDIDOS WHATSAPP                                      */}
        {/* ================================================================ */}
        {activeTab === 'orders' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-neutral-950">
                  Pedidos WhatsApp
                </h2>
                <p className="text-xs text-neutral-500">
                  Cotiza pares sin precio para recalcular el descuento múltiple y sincronizar con la
                  tienda. Solo suma ventas reales al <strong>Marcar como Cobrado</strong>.
                </p>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {[
                  { id: 'all', label: 'Todos' },
                  { id: 'por_cotizar', label: 'Por cotizar', count: pendingQuoteCount, amber: true },
                  { id: 'por_confirmar', label: 'Por confirmar' },
                  { id: 'confirmado', label: 'Confirmados' },
                  { id: 'encargado', label: 'Encargados' },
                  { id: 'cobrado', label: 'Cobrados' },
                  { id: 'cancelado', label: 'Cancelados' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setOrderFilter(f.id)}
                    className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors inline-flex items-center gap-1.5 ${
                      orderFilter === f.id
                        ? 'bg-neutral-950 text-white'
                        : f.amber && f.count > 0
                        ? 'bg-amber-50 text-amber-900 border border-amber-300'
                        : 'bg-white text-neutral-700 border border-neutral-200'
                    }`}
                  >
                    <span>{f.label}</span>
                    {f.count > 0 && (
                      <span
                        className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                          orderFilter === f.id
                            ? 'bg-amber-400 text-neutral-950'
                            : 'bg-amber-500 text-white'
                        }`}
                      >
                        {f.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Buscador insensible a tildes y mayúsculas */}
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar por nombre (ej. Maria), #PED o zapato..."
                value={orderSearchQuery}
                onChange={(e) => setOrderSearchQuery(e.target.value)}
                className="w-full bg-white border border-neutral-200 focus:border-neutral-950 rounded-full pl-10 pr-9 py-2.5 text-xs sm:text-sm outline-none transition-colors"
              />
              {orderSearchQuery && (
                <button
                  type="button"
                  onClick={() => setOrderSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-900"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {loadingOrders ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-neutral-200/80 text-xs font-bold text-neutral-500">
                Cargando pedidos...
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-neutral-200/80 space-y-2">
                <Package className="w-8 h-8 text-neutral-300 mx-auto" />
                <p className="text-sm font-bold text-neutral-900">
                  {orderSearchQuery
                    ? `No encontramos pedidos para "${orderSearchQuery}"`
                    : 'No hay pedidos en este estado'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredOrders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.por_confirmar;
                  const isEditingName = editingOrderNameId === order.id;
                  const items = Array.isArray(order.items) ? order.items : [];
                  const isBusy = busyOrderId === order.id;
                  const isEditableOrder =
                    order.status !== 'cobrado' && order.status !== 'cancelado';
                  const changeFeedback = variantChangeFeedback[order.id];
                  const removedFeedback = removedItemFeedback[order.id];

                  return (
                    <div
                      key={order.id}
                      className="bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-sm flex flex-col justify-between gap-4"
                    >
                      <div>
                        {/* Cabecera tarjeta pedido */}
                        <div className="flex items-start justify-between gap-3 pb-3 border-b border-neutral-100">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-black text-neutral-950">
                                {formatOrderId(order.id)}
                              </span>
                              <span
                                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${meta.badgeClass}`}
                              >
                                {meta.label}
                              </span>
                            </div>

                            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-neutral-500 flex-wrap">
                              <Clock className="w-3.5 h-3.5 shrink-0" />
                              <span>{formatOrderDate(order.created_at)}</span>
                              <span>·</span>

                              {isEditingName ? (
                                <div className="inline-flex items-center gap-1">
                                  <input
                                    type="text"
                                    value={editingOrderNameValue}
                                    onChange={(e) => setEditingOrderNameValue(e.target.value)}
                                    className="bg-[#F5F5F7] border border-neutral-300 rounded-lg px-2 py-0.5 text-xs font-bold text-neutral-950 outline-none w-44"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleSaveCustomerName(order.id)}
                                    className="p-1 rounded-lg bg-neutral-950 text-white"
                                    aria-label="Guardar nombre"
                                  >
                                    <Check className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingOrderNameId(null)}
                                    className="p-1 rounded-lg bg-neutral-200 text-neutral-700"
                                    aria-label="Cancelar"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ) : (
                                <span className="inline-flex items-center gap-1 font-bold text-neutral-900">
                                  {order.customer_name}
                                  <button
                                    type="button"
                                    title="Editar nombre del cliente"
                                    onClick={() => {
                                      setEditingOrderNameId(order.id);
                                      setEditingOrderNameValue(order.customer_name || '');
                                    }}
                                    className="p-0.5 text-neutral-400 hover:text-neutral-900"
                                  >
                                    <Pencil className="w-3 h-3" />
                                  </button>
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="block text-[11px] text-neutral-400">
                              {order.has_unquoted_items ? 'Parcial + por cotizar' : 'Total'}
                            </span>
                            <span className="text-base font-black text-neutral-950">
                              {order.has_unquoted_items && Number(order.subtotal || 0) === 0
                                ? 'Por cotizar'
                                : formatCOP(order.total)}
                            </span>
                          </div>
                        </div>

                        {/* Ítems del pedido */}
                        <div className="py-3 space-y-2.5">
                          {items.map((item, idx) => {
                            const isUnpriced = item.price === null || Number(item.price) <= 0;
                            const inputKey = `${order.id}-${idx}`;
                            const inputVal = quoteInputs[inputKey] ?? '';
                            const syncCatalog = quoteSyncCatalog[inputKey] !== false;
                            const isEditingVariantHere =
                              isEditableOrder &&
                              variantEditor?.orderId === order.id &&
                              variantEditor?.itemIndex === idx;
                            const itemProd = products.find((p) => p.id === item.productId);
                            const itemProdVariants = getProductVariants(itemProd);
                            const itemProdSizes =
                              getProductSizes(itemProd).length > 0
                                ? getProductSizes(itemProd)
                                : ALL_SIZES;

                            return (
                              <div
                                key={inputKey}
                                className={`rounded-2xl p-2.5 ${
                                  item.outOfStock
                                    ? 'bg-red-50/80 border border-red-200'
                                    : isUnpriced
                                    ? 'bg-amber-50/90 border border-amber-300'
                                    : 'bg-[#F5F5F7]'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 rounded-xl bg-white p-1 shrink-0 flex items-center justify-center overflow-hidden">
                                    <ShoeImage
                                      src={item.imageUrl}
                                      alt={item.name}
                                      className="w-full h-full object-contain"
                                    />
                                  </div>
                                  <div className="min-w-0 flex-1 text-xs">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <p className="font-bold text-neutral-900 truncate">
                                        {item.name}
                                      </p>
                                      {item.outOfStock && (
                                        <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[10px] font-bold">
                                          Agotado (Link enviado)
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-neutral-500">
                                      {item.colorName} · Talla {item.size} · Cant: {item.qty}
                                    </p>
                                  </div>
                                  {isUnpriced ? (
                                    <span className="text-[11px] font-bold text-amber-900 bg-amber-200/70 px-2 py-0.5 rounded-lg shrink-0">
                                      Por cotizar
                                    </span>
                                  ) : (
                                    <span className="text-xs font-bold text-neutral-900 pr-1 shrink-0">
                                      {formatCOP(Number(item.price) * Number(item.qty || 1))}
                                    </span>
                                  )}
                                </div>

                                {/* Acciones rápidas por ítem (bloqueadas si cobrado o cancelado) */}
                                {isEditableOrder && (
                                  <div className="mt-2 pt-2 border-t border-neutral-200/60 flex flex-wrap items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        isEditingVariantHere
                                          ? setVariantEditor(null)
                                          : openVariantEditor(order, idx)
                                      }
                                      className="px-2.5 py-1 rounded-lg bg-white hover:bg-neutral-100 border border-neutral-200 text-[11px] font-bold text-neutral-800 inline-flex items-center gap-1"
                                    >
                                      <Palette className="w-3 h-3" />
                                      Cambiar color / talla
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        setOutOfStockModal({
                                          order,
                                          itemIndex: idx,
                                          hideProduct: true,
                                          generatedUrl: null,
                                        })
                                      }
                                      className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-[11px] font-bold text-amber-900 inline-flex items-center gap-1"
                                    >
                                      <Link2 className="w-3 h-3" />
                                      Modelo agotado (Enviar link al cliente)
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => setRemoveItemModal({ order, itemIndex: idx })}
                                      className="px-2.5 py-1 rounded-lg bg-white hover:bg-red-50 border border-neutral-200 hover:border-red-200 text-[11px] font-bold text-neutral-600 hover:text-red-700 inline-flex items-center gap-1"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                      Quitar par
                                    </button>
                                  </div>
                                )}

                                {/* Mini editor inline Escenario 1 */}
                                {isEditingVariantHere && (
                                  <div className="mt-2.5 p-3 rounded-xl bg-white border border-neutral-300 space-y-2.5 text-xs">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-neutral-500 mb-1">
                                          Nuevo color disponible
                                        </label>
                                        {itemProdVariants.length > 0 ? (
                                          <select
                                            value={variantEditor.selectedVariantIdx}
                                            onChange={(e) =>
                                              setVariantEditor((prev) => ({
                                                ...prev,
                                                selectedVariantIdx: Number(e.target.value),
                                              }))
                                            }
                                            className="w-full bg-[#F5F5F7] rounded-lg px-2.5 py-1.5 text-xs font-bold outline-none"
                                          >
                                            {itemProdVariants.map((v, vIdx) => (
                                              <option key={v.id || vIdx} value={vIdx}>
                                                {v.colorName}
                                                {isVariantAvailable(v) ? '' : ' (Agotado)'}
                                              </option>
                                            ))}
                                          </select>
                                        ) : (
                                          <p className="text-[11px] text-neutral-500">
                                            Sin otras variantes registradas
                                          </p>
                                        )}
                                      </div>

                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-neutral-500 mb-1">
                                          Nueva talla (CO)
                                        </label>
                                        <select
                                          value={variantEditor.selectedSize}
                                          onChange={(e) =>
                                            setVariantEditor((prev) => ({
                                              ...prev,
                                              selectedSize: e.target.value,
                                            }))
                                          }
                                          className="w-full bg-[#F5F5F7] rounded-lg px-2.5 py-1.5 text-xs font-bold outline-none"
                                        >
                                          {itemProdSizes.map((sz) => (
                                            <option key={sz} value={sz}>
                                              Talla {sz}
                                            </option>
                                          ))}
                                        </select>
                                      </div>
                                    </div>

                                    {itemProd && (
                                      <div className="space-y-1.5 pt-1 text-[11px] text-neutral-700">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                          <input
                                            type="checkbox"
                                            checked={variantEditor.markOldColorUnavailable}
                                            onChange={(e) =>
                                              setVariantEditor((prev) => ({
                                                ...prev,
                                                markOldColorUnavailable: e.target.checked,
                                              }))
                                            }
                                            className="accent-neutral-950 w-3.5 h-3.5 rounded"
                                          />
                                          <span>
                                            Marcar el color anterior (&quot;{item.colorName}&quot;)
                                            como NO disponible en la tienda
                                          </span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                          <input
                                            type="checkbox"
                                            checked={variantEditor.removeOldSize}
                                            onChange={(e) =>
                                              setVariantEditor((prev) => ({
                                                ...prev,
                                                removeOldSize: e.target.checked,
                                              }))
                                            }
                                            className="accent-neutral-950 w-3.5 h-3.5 rounded"
                                          />
                                          <span>
                                            Quitar la talla anterior (&quot;{item.size}&quot;) del
                                            catálogo
                                          </span>
                                        </label>
                                      </div>
                                    )}

                                    <div className="flex justify-end gap-2 pt-1">
                                      <button
                                        type="button"
                                        onClick={() => setVariantEditor(null)}
                                        className="px-3 py-1.5 rounded-lg bg-neutral-100 text-neutral-700 text-[11px] font-bold"
                                      >
                                        Cancelar
                                      </button>
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => handleSaveVariantChange(order)}
                                        className="px-3 py-1.5 rounded-lg bg-neutral-950 text-white text-[11px] font-bold"
                                      >
                                        Guardar cambio
                                      </button>
                                    </div>
                                  </div>
                                )}

                                {isUnpriced && isEditableOrder && (
                                  <div className="mt-2.5 pt-2.5 border-t border-amber-200/90 space-y-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <div className="relative flex-1 min-w-[140px]">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-neutral-500">
                                          $
                                        </span>
                                        <input
                                          type="number"
                                          min={1000}
                                          step={1000}
                                          placeholder="Precio COP (ej. 135000)"
                                          value={inputVal}
                                          onChange={(e) =>
                                            setQuoteInputs((prev) => ({
                                              ...prev,
                                              [inputKey]: e.target.value,
                                            }))
                                          }
                                          className="w-full bg-white border border-amber-300 focus:border-neutral-950 rounded-xl pl-7 pr-3 py-1.5 text-xs font-bold outline-none"
                                        />
                                      </div>
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => {
                                          const num = Number(inputVal);
                                          if (!num || num <= 0) {
                                            showToast('Ingresa un precio válido mayor a $0');
                                            return;
                                          }
                                          handleAssignOrderItemPrice(
                                            order,
                                            idx,
                                            num,
                                            syncCatalog
                                          );
                                          setQuoteInputs((prev) => {
                                            const copy = { ...prev };
                                            delete copy[inputKey];
                                            return copy;
                                          });
                                        }}
                                        className="px-3.5 py-1.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold transition-colors shrink-0"
                                      >
                                        Guardar precio
                                      </button>
                                    </div>
                                    <label className="flex items-center gap-2 text-[11px] font-semibold text-amber-950 cursor-pointer">
                                      <input
                                        type="checkbox"
                                        checked={syncCatalog}
                                        onChange={(e) =>
                                          setQuoteSyncCatalog((prev) => ({
                                            ...prev,
                                            [inputKey]: e.target.checked,
                                          }))
                                        }
                                        className="accent-neutral-950 w-3.5 h-3.5 rounded"
                                      />
                                      <span>Actualizar también en la tienda pública</span>
                                    </label>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {Number(order.multi_discount || 0) > 0 && (
                          <p className="text-[11px] font-semibold text-emerald-700">
                            Descuento múltiple: -{formatCOP(order.multi_discount)}
                          </p>
                        )}
                        {Number(order.coupon_discount || 0) > 0 && (
                          <p className="text-[11px] font-semibold text-emerald-700">
                            Cupón {order.coupon_code}: -{formatCOP(order.coupon_discount)}
                          </p>
                        )}

                        {/* Botones de notificación rápida tras cambios (Escenarios 1, 2, 3) */}
                        {isEditableOrder && (changeFeedback || removedFeedback || order.edit_token) && (
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {changeFeedback && (
                              <button
                                type="button"
                                onClick={() =>
                                  openWhatsAppWithText(
                                    order,
                                    buildVariantChangeWhatsAppMessage({
                                      order,
                                      oldItem: changeFeedback.oldItem,
                                      newItem: changeFeedback.newItem,
                                      settings,
                                    })
                                  )
                                }
                                className="px-3 py-1.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-[11px] font-bold inline-flex items-center gap-1.5"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                Enviar cambio por WhatsApp
                              </button>
                            )}
                            {removedFeedback && (
                              <button
                                type="button"
                                onClick={() =>
                                  openWhatsAppWithText(
                                    order,
                                    buildRemovedItemWhatsAppMessage({
                                      order,
                                      removedItem: removedFeedback,
                                      settings,
                                    })
                                  )
                                }
                                className="px-3 py-1.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-[11px] font-bold inline-flex items-center gap-1.5"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                Notificar nuevo total por WhatsApp
                              </button>
                            )}
                            {order.edit_token && (
                              <button
                                type="button"
                                onClick={() => {
                                  const url = `${window.location.origin}/?editarPedido=${encodeURIComponent(
                                    order.id
                                  )}&token=${encodeURIComponent(order.edit_token)}`;
                                  navigator.clipboard?.writeText(url);
                                  showToast('Link de edición copiado al portapapeles');
                                }}
                                className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-[11px] font-bold inline-flex items-center gap-1.5"
                              >
                                <Copy className="w-3.5 h-3.5" />
                                Copiar link de cambio activo
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Acciones de flujo de estado */}
                      <div className="pt-3 border-t border-neutral-100 flex flex-wrap items-center gap-2">
                        {order.status === 'por_cotizar' && (
                          <div className="w-full flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-amber-800 inline-flex items-center gap-1.5">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              Asigna precio arriba para habilitar cobro
                            </span>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleUpdateOrderStatus(order, 'cancelado')}
                              className="py-1.5 px-3 bg-neutral-100 hover:bg-red-50 hover:text-red-600 text-neutral-600 text-xs font-semibold rounded-xl shrink-0"
                            >
                              Cancelar pedido
                            </button>
                          </div>
                        )}

                        {order.status === 'por_confirmar' && (
                          <>
                            {!order.has_unquoted_items && (
                              <button
                                type="button"
                                onClick={() => handleOpenQuoteWhatsApp(order)}
                                className="w-full py-2.5 px-3 bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5 shadow-sm"
                              >
                                <MessageCircle className="w-4 h-4" />
                                Enviar cotización por WhatsApp
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleUpdateOrderStatus(order, 'confirmado')}
                              className="flex-1 py-2.5 px-3 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold rounded-xl"
                            >
                              Confirmado
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleUpdateOrderStatus(order, 'cancelado')}
                              className="py-2.5 px-3 bg-neutral-100 hover:bg-red-50 hover:text-red-600 text-neutral-600 text-xs font-semibold rounded-xl"
                            >
                              Cancelar pedido
                            </button>
                          </>
                        )}

                        {order.status === 'confirmado' && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleUpdateOrderStatus(order, 'encargado')}
                              className="flex-1 py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5"
                            >
                              <Truck className="w-4 h-4" />
                              Marcar como Encargado
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleUpdateOrderStatus(order, 'cancelado')}
                              className="py-2.5 px-3 bg-neutral-100 hover:bg-red-50 hover:text-red-600 text-neutral-600 text-xs font-semibold rounded-xl"
                            >
                              Cancelar pedido
                            </button>
                          </>
                        )}

                        {order.status === 'encargado' && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy || Boolean(order.has_unquoted_items)}
                              onClick={() => handleUpdateOrderStatus(order, 'cobrado')}
                              className={`flex-1 py-2.5 px-3 text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5 shadow-sm ${
                                order.has_unquoted_items
                                  ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                              }`}
                            >
                              <DollarSign className="w-4 h-4" />
                              {isBusy ? 'Procesando...' : 'Marcar como Cobrado'}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleUpdateOrderStatus(order, 'cancelado')}
                              className="py-2.5 px-3 bg-neutral-100 hover:bg-red-50 hover:text-red-600 text-neutral-600 text-xs font-semibold rounded-xl"
                            >
                              Cancelar pedido
                            </button>
                          </>
                        )}

                        {order.status === 'cobrado' && (
                          <div className="w-full flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                              <CheckCircle2 className="w-4 h-4" />
                              Cobrado
                            </span>
                            {order.review_sent ? (
                              <span className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold inline-flex items-center gap-1.5">
                                <MessageCircle className="w-3.5 h-3.5" />
                                Mensaje de reseña enviado ✓
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleSendReviewCoupon(order)}
                                className="px-3.5 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold inline-flex items-center gap-1.5"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                Enviar mensaje de reseña ({settings.review_discount_pct || 2}% OFF)
                              </button>
                            )}
                          </div>
                        )}

                        {order.status === 'cancelado' && (
                          <span className="text-xs text-neutral-400 font-medium">
                            Pedido cancelado
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* PESTAÑA 3: VENTAS, MÉTRICAS Y CONFIGURACIÓN                      */}
        {/* ================================================================ */}
        {activeTab === 'metrics' && (
          <div className="space-y-6">
            {/* KPIs reales únicamente sobre cobrado */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-3xl p-5 border border-neutral-200/80">
                <span className="text-xs font-bold text-neutral-500 uppercase">
                  Ingresos totales
                </span>
                <p className="text-3xl font-black text-neutral-950 mt-1">
                  {formatCOP(totalRevenue)}
                </p>
                <span className="text-xs text-emerald-700 font-semibold mt-1 block">
                  {paidOrders.length} {paidOrders.length === 1 ? 'pedido cobrado' : 'pedidos cobrados'}
                </span>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-neutral-200/80">
                <span className="text-xs font-bold text-neutral-500 uppercase">
                  Pares vendidos
                </span>
                <p className="text-3xl font-black text-neutral-950 mt-1">{totalPaidPairs}</p>
                <span className="text-xs text-neutral-500 mt-1 block">
                  Contabilizados al cobrar
                </span>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-neutral-200/80">
                <span className="text-xs font-bold text-neutral-500 uppercase">
                  Pedidos en curso
                </span>
                <p className="text-3xl font-black text-amber-600 mt-1">
                  {inProgressOrdersCount}
                </p>
                <span className="text-xs text-neutral-500 mt-1 block">
                  {pendingQuoteCount} por cotizar
                </span>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-neutral-200/80">
                <span className="text-xs font-bold text-neutral-500 uppercase">
                  Reseñas enviadas
                </span>
                <p className="text-3xl font-black text-emerald-700 mt-1">{reviewSentCount}</p>
                <span className="text-xs text-neutral-500 mt-1 block">
                  Cupones {settings.review_discount_pct || 2}% OFF emitidos
                </span>
              </div>
            </div>

            {/* Ranking referencias más vendidas */}
            <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-neutral-950">
                  Ranking de referencias más vendidas
                </h3>
                <span className="text-xs text-neutral-500">Sincronizado con Top 10</span>
              </div>
              {topRankingProducts.length === 0 ? (
                <p className="text-xs text-neutral-500">
                  Aún no hay productos publicados para mostrar en el ranking.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {topRankingProducts.map((prod, idx) => (
                    <div
                      key={prod.id}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-[#F5F5F7]"
                    >
                      <span className="w-6 h-6 rounded-full bg-neutral-950 text-white text-[11px] font-black flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-neutral-950 truncate">{prod.name}</p>
                        <p className="text-[11px] text-neutral-500">
                          {prod.price ? formatCOP(prod.price) : 'Consultar precio'}
                        </p>
                      </div>
                      <span className="text-xs font-black text-emerald-700 shrink-0">
                        {prod.sold_count || 0} und.
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Formulario store_settings (id = 1) */}
            <form
              onSubmit={handleSaveSettings}
              className="bg-white rounded-3xl p-6 border border-neutral-200/80 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-neutral-900" />
                  <div>
                    <h3 className="text-base font-extrabold text-neutral-950">
                      Configuración de la tienda (store_settings)
                    </h3>
                    <p className="text-xs text-neutral-500">
                      Actualiza en vivo el WhatsApp receptor, Instagram, ubicación y valores de la
                      dinámica de descuento.
                    </p>
                  </div>
                </div>
                <a
                  href={ig.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-neutral-100 hover:bg-neutral-200 text-xs font-bold text-neutral-900 self-start"
                >
                  <InstagramIcon className="w-3.5 h-3.5" />
                  {ig.handle}
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">
                    Nombre de la tienda
                  </label>
                  <input
                    type="text"
                    value={settingsForm.store_name || ''}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({ ...prev, store_name: e.target.value }))
                    }
                    className="w-full bg-[#F5F5F7] border border-neutral-200 focus:border-neutral-950 rounded-xl px-3.5 py-2.5 text-sm font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">
                    WhatsApp receptor (con 57)
                  </label>
                  <input
                    type="text"
                    value={settingsForm.whatsapp_number || ''}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        whatsapp_number: e.target.value.replace(/[^\d]/g, ''),
                      }))
                    }
                    placeholder="573005190635"
                    className="w-full bg-[#F5F5F7] border border-neutral-200 focus:border-neutral-950 rounded-xl px-3.5 py-2.5 text-sm font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">
                    Usuario de Instagram (sin @)
                  </label>
                  <input
                    type="text"
                    value={settingsForm.instagram_handle || ''}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        instagram_handle: e.target.value.replace(/^@+/, ''),
                      }))
                    }
                    placeholder="jr.trend.shoes"
                    className="w-full bg-[#F5F5F7] border border-neutral-200 focus:border-neutral-950 rounded-xl px-3.5 py-2.5 text-sm font-bold outline-none"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">
                    Ubicación y envíos
                  </label>
                  <input
                    type="text"
                    value={settingsForm.location_text || ''}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({ ...prev, location_text: e.target.value }))
                    }
                    className="w-full bg-[#F5F5F7] border border-neutral-200 focus:border-neutral-950 rounded-xl px-3.5 py-2.5 text-sm font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">
                    Precio mínimo promo (COP)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={settingsForm.promo_min_price ?? 110000}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        promo_min_price: Number(e.target.value),
                      }))
                    }
                    className="w-full bg-[#F5F5F7] border border-neutral-200 focus:border-neutral-950 rounded-xl px-3.5 py-2.5 text-sm font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">
                    Descuento por par adicional (COP)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={settingsForm.promo_step_discount ?? 10000}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        promo_step_discount: Number(e.target.value),
                      }))
                    }
                    className="w-full bg-[#F5F5F7] border border-neutral-200 focus:border-neutral-950 rounded-xl px-3.5 py-2.5 text-sm font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">
                    Descuento cupón reseña (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={settingsForm.review_discount_pct ?? 2}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        review_discount_pct: Number(e.target.value),
                      }))
                    }
                    className="w-full bg-[#F5F5F7] border border-neutral-200 focus:border-neutral-950 rounded-xl px-3.5 py-2.5 text-sm font-bold outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-5 py-3 rounded-2xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-extrabold inline-flex items-center gap-2 disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  {savingSettings ? 'Guardando...' : 'Guardar configuración'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* MODAL ESCENARIO 2: MODELO AGOTADO -> GENERAR LINK PARA CLIENTE */}
      {outOfStockModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setOutOfStockModal(null)}
        >
          <div
            className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-neutral-950">
                Modelo agotado · {formatOrderId(outOfStockModal.order.id)}
              </h3>
              <button
                type="button"
                onClick={() => setOutOfStockModal(null)}
                className="p-2 rounded-full bg-neutral-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!outOfStockModal.generatedUrl ? (
              <>
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
                  <p className="font-bold">
                    Par agotado: {outOfStockModal.order.items?.[outOfStockModal.itemIndex]?.name}
                  </p>
                  <p>
                    Se marcará como <code className="font-bold">outOfStock: true</code> en el
                    pedido para que el cliente vea cuál debe cambiar por otro modelo o confirmar solo
                    los disponibles.
                  </p>
                </div>

                <label className="flex items-start gap-2.5 text-xs font-semibold text-neutral-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={outOfStockModal.hideProduct}
                    onChange={(e) =>
                      setOutOfStockModal((prev) =>
                        prev ? { ...prev, hideProduct: e.target.checked } : null
                      )
                    }
                    className="mt-0.5 accent-neutral-950 w-4 h-4 rounded"
                  />
                  <span>
                    Ocultar este modelo de la tienda pública (<code className="text-[11px]">published = false</code>)
                  </span>
                </label>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setOutOfStockModal(null)}
                    className="px-4 py-2.5 rounded-xl bg-neutral-100 text-neutral-700 text-xs font-bold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={busyOrderId === outOfStockModal.order.id}
                    onClick={handleConfirmOutOfStockLink}
                    className="px-4 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold"
                  >
                    {busyOrderId === outOfStockModal.order.id
                      ? 'Generando...'
                      : 'Generar link de cambio'}
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-xs text-neutral-600">
                  Enlace único generado para <strong>{outOfStockModal.order.customer_name}</strong>:
                </p>
                <div className="p-3 rounded-xl bg-[#F5F5F7] border border-neutral-200 text-[11px] font-mono break-all select-all">
                  {outOfStockModal.generatedUrl}
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(outOfStockModal.generatedUrl);
                      showToast('Link copiado al portapapeles');
                    }}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-xs font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copiar link
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const targetItem =
                        outOfStockModal.order.items?.[outOfStockModal.itemIndex];
                      openWhatsAppWithText(
                        outOfStockModal.order,
                        buildOutOfStockLinkWhatsAppMessage({
                          order: outOfStockModal.order,
                          item: targetItem,
                          editUrl: outOfStockModal.generatedUrl,
                        })
                      );
                    }}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Enviar por WhatsApp al cliente
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* MODAL ESCENARIO 3: QUITAR PAR DEL PEDIDO */}
      {removeItemModal && (() => {
        const { order, itemIndex } = removeItemModal;
        const items = Array.isArray(order.items) ? order.items : [];
        const removedItem = items[itemIndex];
        const isLastItem = items.length <= 1;
        const remaining = items.filter((_, i) => i !== itemIndex);
        const previewSummary = calculateOrderSummary(
          remaining,
          settings,
          resolveOrderCouponPct(order, settings)
        );
        const lostDiscount = Math.max(
          0,
          Number(order.multi_discount || 0) - Number(previewSummary.multi_discount || 0)
        );

        return (
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setRemoveItemModal(null)}
          >
            <div
              className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-neutral-950">
                  {isLastItem ? 'Último par del pedido' : 'Quitar par del pedido'}
                </h3>
                <button
                  type="button"
                  onClick={() => setRemoveItemModal(null)}
                  className="p-2 rounded-full bg-neutral-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isLastItem ? (
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-900 space-y-1">
                  <p className="font-bold">
                    {removedItem?.name} es el único par en {formatOrderId(order.id)}.
                  </p>
                  <p>
                    Si lo quitas, no quedarán pares en el pedido. ¿Deseas pasar el pedido
                    directamente a estado <strong>Cancelado</strong>?
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 text-xs">
                  <p className="text-neutral-700">
                    Vas a quitar <strong>{removedItem?.name}</strong> ({removedItem?.colorName},
                    Talla {removedItem?.size}).
                  </p>
                  <div className="p-3 rounded-2xl bg-[#F5F5F7] space-y-1">
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Total actual:</span>
                      <span className="font-bold">{formatCOP(order.total)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Nuevo total:</span>
                      <span className="font-black text-neutral-950">
                        {previewSummary.has_unquoted_items && previewSummary.subtotal === 0
                          ? 'Por cotizar'
                          : formatCOP(previewSummary.total)}
                      </span>
                    </div>
                    {lostDiscount > 0 && (
                      <p className="text-[11px] font-bold text-amber-800 pt-1">
                        Nota: al quedar menos pares elegibles, pierde -{formatCOP(lostDiscount)} del
                        descuento por compra múltiple.
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setRemoveItemModal(null)}
                  className="px-4 py-2.5 rounded-xl bg-neutral-100 text-neutral-700 text-xs font-bold"
                >
                  Volver
                </button>
                <button
                  type="button"
                  disabled={busyOrderId === order.id}
                  onClick={handleConfirmRemoveItem}
                  className={`px-4 py-2.5 rounded-xl text-white text-xs font-bold ${
                    isLastItem
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-neutral-950 hover:bg-neutral-800'
                  }`}
                >
                  {busyOrderId === order.id
                    ? 'Actualizando...'
                    : isLastItem
                    ? 'Sí, pasar a Cancelado'
                    : 'Sí, quitar par'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
