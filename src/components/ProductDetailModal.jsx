import React from 'react';
import { X, ShoppingBag, Ruler, MessageCircle, Sparkles, Star, Plus, Minus } from 'lucide-react';
import {
  formatCOP,
  getProductVariants,
  getProductSizes,
  getProductReviews,
  isVariantAvailable,
  DEFAULT_SETTINGS,
} from '../lib/helpers.js';
import { ShoeImage } from './BrandLogo.jsx';

export default function ProductDetailModal({
  product,
  colorIdx,
  setColorIdx,
  selectedSize,
  setSelectedSize,
  qty,
  setQty,
  settings = DEFAULT_SETTINGS,
  onClose,
  onOpenSizeGuide,
  onAddToCart,
}) {
  if (!product) return null;

  const variants = getProductVariants(product);
  const sizes = getProductSizes(product);
  const reviews = getProductReviews(product);
  const activeVariant = variants[colorIdx] || variants[0] || {
    id: 'default',
    colorName: 'Único',
    colorHex: '#18181B',
    imageUrl: '',
  };

  const activeVariantAvailable = isVariantAvailable(activeVariant);
  const allVariantsOutOfStock =
    variants.length > 0 && variants.every((v) => !isVariantAvailable(v));

  const hasPrice = product.price !== null && Number(product.price) > 0;
  const minPromoPrice = Number(settings?.promo_min_price ?? DEFAULT_SETTINGS.promo_min_price);
  const soldCount = Number(product.sold_count || 0);
  const reviewDiscountPct = Number(settings?.review_discount_pct ?? 2);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-3xl max-h-[92vh] rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="px-5 py-3.5 border-b border-neutral-100 flex items-center justify-between shrink-0">
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            {product.brand} · {product.category} · {product.gender}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-neutral-100 hover:bg-neutral-200 transition-colors"
            aria-label="Cerrar detalle"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cuerpo scrollable */}
        <div className="overflow-y-auto p-5 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Galería principal */}
            <div className="space-y-3">
              <div className="aspect-square bg-[#F5F5F7] rounded-3xl p-4 sm:p-6 flex items-center justify-center overflow-hidden">
                <ShoeImage
                  src={activeVariant.imageUrl}
                  alt={`${product.name} - ${activeVariant.colorName}`}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex items-center justify-between text-xs text-neutral-500 px-1">
                <span className="inline-flex items-center gap-1 font-semibold text-neutral-800">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {reviews.length > 0
                    ? `${reviews.length} ${reviews.length === 1 ? 'reseña' : 'reseñas'}`
                    : 'Calidad garantizada'}
                </span>
                <span className="font-semibold text-neutral-700">
                  {soldCount > 0
                    ? `${soldCount} ${soldCount === 1 ? 'vendido' : 'vendidos'}`
                    : 'Nuevo ingreso'}
                </span>
              </div>
            </div>

            {/* Selección rápida estilo Temu */}
            <div className="flex flex-col">
              <h2 className="text-xl font-extrabold text-neutral-950 leading-tight">
                {product.name}
              </h2>

              <div className="mt-2 flex items-center gap-2.5 flex-wrap">
                {hasPrice ? (
                  <>
                    <span className="text-2xl font-black text-neutral-950">
                      {formatCOP(product.price)}
                    </span>
                    {Number(product.price) >= minPromoPrice && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-full">
                        <Sparkles className="w-3 h-3" />
                        Aplica promo compra múltiple
                      </span>
                    )}
                  </>
                ) : (
                  <div className="w-full space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 text-sm font-extrabold bg-amber-50 text-amber-900 border border-amber-300 px-3 py-1 rounded-full">
                      <MessageCircle className="w-4 h-4" />
                      Consultar precio
                    </span>
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      Elige color y talla, agrégalo a tu pedido y te confirmamos el valor exacto por
                      WhatsApp.
                    </p>
                  </div>
                )}
              </div>

              {/* Selector de variante de color usando miniaturas con foto real */}
              {variants.length > 0 && (
                <div className="mt-5">
                  <p className="text-xs font-bold text-neutral-700 mb-2">
                    Color:{' '}
                    <span className="font-semibold text-neutral-500">
                      {activeVariant.colorName}
                    </span>
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {variants.map((variant, idx) => {
                      const available = isVariantAvailable(variant);
                      return (
                        <button
                          key={variant.id || idx}
                          type="button"
                          disabled={!available}
                          onClick={() => available && setColorIdx(idx)}
                          className={`relative rounded-2xl p-1.5 bg-[#F5F5F7] border-2 transition-all flex flex-col items-center gap-1 ${
                            !available
                              ? 'opacity-50 cursor-not-allowed border-transparent'
                              : colorIdx === idx
                              ? 'border-neutral-950 bg-white shadow-sm'
                              : 'border-transparent hover:border-neutral-300'
                          }`}
                        >
                          <div className="relative w-full aspect-square rounded-xl overflow-hidden flex items-center justify-center bg-white/60">
                            <ShoeImage
                              src={variant.imageUrl}
                              alt={variant.colorName}
                              className="w-full h-full object-contain"
                            />
                            {!available && (
                              <span className="absolute inset-x-1 bottom-1 py-0.5 rounded bg-neutral-950/85 text-white text-[9px] font-bold text-center">
                                Agotado
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 w-full justify-center px-0.5">
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-neutral-300 shrink-0"
                              style={{ backgroundColor: variant.colorHex || '#18181B' }}
                            />
                            <span
                              className={`text-[10px] font-semibold truncate ${
                                !available
                                  ? 'line-through text-neutral-400'
                                  : 'text-neutral-700'
                              }`}
                            >
                              {variant.colorName}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Selector de tallas CO tipo píldora + Guía de tallas */}
              <div className="mt-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-neutral-700">
                    Talla (CO):{' '}
                    <span className="text-neutral-950">{selectedSize || 'Elige'}</span>
                  </span>
                  <button
                    type="button"
                    onClick={onOpenSizeGuide}
                    className="inline-flex items-center gap-1 text-xs font-bold text-neutral-900 underline hover:text-emerald-700"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    Guía de tallas
                  </button>
                </div>

                {sizes.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`min-w-[46px] px-3.5 py-2 rounded-full text-xs font-bold border transition-all ${
                          String(selectedSize) === String(sz)
                            ? 'bg-neutral-950 text-white border-neutral-950 shadow-sm'
                            : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-amber-800 bg-amber-50 px-3 py-2 rounded-xl">
                    Talla a confirmar directamente por WhatsApp.
                  </p>
                )}
              </div>

              {/* Cantidad */}
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs font-bold text-neutral-700">Cantidad</span>
                <div className="inline-flex items-center border border-neutral-200 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 hover:bg-neutral-100 rounded-l-xl"
                    aria-label="Restar cantidad"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-4 text-sm font-bold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="px-3 py-2 hover:bg-neutral-100 rounded-r-xl"
                    aria-label="Sumar cantidad"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Botón principal en escritorio */}
              <div className="mt-6 hidden sm:block">
                <button
                  type="button"
                  disabled={!activeVariantAvailable || allVariantsOutOfStock}
                  onClick={onAddToCart}
                  className={`w-full py-4 font-bold rounded-2xl text-sm flex items-center justify-center gap-2 transition-all ${
                    !activeVariantAvailable || allVariantsOutOfStock
                      ? 'bg-neutral-200 text-neutral-500 cursor-not-allowed'
                      : 'bg-neutral-950 hover:bg-neutral-800 text-white active:scale-[0.99]'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  {!activeVariantAvailable || allVariantsOutOfStock
                    ? 'Color agotado temporalmente'
                    : hasPrice
                    ? `Agregar a mi pedido · ${formatCOP(Number(product.price) * qty)}`
                    : 'Agregar a mi pedido · Consultar precio'}
                </button>
                <p className="text-[11px] text-neutral-500 text-center mt-2">
                  Sin pagos anticipados en web · Confirmas todo directo en WhatsApp.
                </p>
              </div>
            </div>
          </div>

          {/* Reseñas */}
          <div className="mt-7 pt-6 border-t border-neutral-100 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-neutral-950">Reseñas de clientes</h3>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full self-start">
                Deja tu reseña al recibir y gana {reviewDiscountPct}% OFF
              </span>
            </div>

            {reviews.length > 0 ? (
              <div className="space-y-2.5">
                {reviews.map((rev, i) => (
                  <div key={i} className="p-3.5 rounded-2xl border border-neutral-100 bg-white">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-neutral-900">
                        {rev.user || 'Cliente verificado'}
                        {rev.city ? (
                          <span className="font-normal text-neutral-400"> · {rev.city}</span>
                        ) : null}
                      </span>
                      {rev.date && <span className="text-[11px] text-neutral-400">{rev.date}</span>}
                    </div>
                    <p className="text-xs text-neutral-600 mt-1.5 leading-relaxed">{rev.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-neutral-500">
                Sé de los primeros en dejar tu reseña de este modelo al recibir tu pedido.
              </p>
            )}
          </div>
        </div>

        {/* Botón fijo abajo en celular */}
        <div className="sm:hidden p-4 border-t border-neutral-200 bg-white shrink-0">
          <button
            type="button"
            disabled={!activeVariantAvailable || allVariantsOutOfStock}
            onClick={onAddToCart}
            className={`w-full py-3.5 font-bold rounded-2xl text-sm flex items-center justify-center gap-2 ${
              !activeVariantAvailable || allVariantsOutOfStock
                ? 'bg-neutral-200 text-neutral-500 cursor-not-allowed'
                : 'bg-neutral-950 active:bg-neutral-800 text-white'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            {!activeVariantAvailable || allVariantsOutOfStock
              ? 'Color agotado temporalmente'
              : hasPrice
              ? `Agregar a mi pedido · ${formatCOP(Number(product.price) * qty)}`
              : 'Agregar a mi pedido · Consultar precio'}
          </button>
        </div>
      </div>
    </div>
  );
}
