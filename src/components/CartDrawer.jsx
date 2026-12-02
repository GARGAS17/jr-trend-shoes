import React, { useState, useMemo } from 'react';
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  MessageCircle,
  Tag,
  CheckCircle2,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { supabase } from '../lib/supabase.js';
import {
  DEFAULT_SETTINGS,
  formatCOP,
  formatOrderId,
  calculateOrderSummary,
  generateOrderId,
  buildOrderWhatsAppMessage,
  buildUpdatedOrderWhatsAppMessage,
} from '../lib/helpers.js';
import { ShoeImage } from './BrandLogo.jsx';

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  editingOrder = null,
  onOrderUpdated = null,
  settings = DEFAULT_SETTINGS,
  showToast,
}) {
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null); // { code, discount_pct }
  const [couponTouched, setCouponTouched] = useState(false);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [customerFullName, setCustomerFullName] = useState('');
  const [customerNameTouched, setCustomerNameTouched] = useState(false);
  const [customerNameError, setCustomerNameError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastWhatsAppLink, setLastWhatsAppLink] = useState(null); // { orderId, url, updated }

  const minPromoPrice = Number(settings?.promo_min_price ?? DEFAULT_SETTINGS.promo_min_price);
  const stepDiscount = Number(
    settings?.promo_step_discount ?? DEFAULT_SETTINGS.promo_step_discount
  );
  const reviewPct = Number(settings?.review_discount_pct ?? DEFAULT_SETTINGS.review_discount_pct);

  const effectiveCustomerName = customerNameTouched
    ? customerFullName
    : editingOrder?.customerName || customerFullName;

  const effectiveCoupon = useMemo(() => {
    if (couponTouched) return appliedCoupon;
    if (editingOrder?.couponCode) {
      return { code: editingOrder.couponCode, discount_pct: reviewPct };
    }
    return appliedCoupon;
  }, [couponTouched, appliedCoupon, editingOrder?.couponCode, reviewPct]);

  const summary = useMemo(
    () => calculateOrderSummary(cart, settings, effectiveCoupon?.discount_pct || 0),
    [cart, settings, effectiveCoupon]
  );

  if (!isOpen) return null;

  const handleValidateCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      showToast('Escribe tu código de cupón');
      return;
    }

    setValidatingCoupon(true);
    try {
      const { data, error } = await supabase.rpc('validate_coupon', { p_code: code });
      if (error) throw error;

      const row = Array.isArray(data) ? data[0] : data;
      if (row && row.valid) {
        const discountPct = Number(row.discount_pct || reviewPct || 2);
        const resolvedCode = row.code || code;
        setCouponTouched(true);
        setAppliedCoupon({ code: resolvedCode, discount_pct: discountPct });
        setCouponInput(resolvedCode);
        showToast(`Cupón ${resolvedCode} aplicado: ${discountPct}% OFF adicional`);
      } else {
        setCouponTouched(true);
        setAppliedCoupon(null);
        showToast('Cupón no válido o ya utilizado');
      }
    } catch {
      showToast('No se pudo validar el cupón en este momento');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleSendToWhatsApp = async () => {
    if (cart.length === 0 || submitting) return;

    const cleanName = effectiveCustomerName.trim();
    if (cleanName.length < 3) {
      setCustomerNameError(true);
      showToast('Ingresa tu nombre completo antes de enviar tu pedido');
      return;
    }

    setSubmitting(true);
    try {
      const dbItems = cart.map((item) => ({
        productId: item.productId,
        name: item.name,
        brand: item.brand,
        colorName: item.colorName,
        colorHex: item.colorHex,
        imageUrl: item.imageUrl || '',
        size: String(item.size),
        qty: Number(item.qty) || 1,
        price:
          item.price !== null && item.price !== undefined && Number(item.price) > 0
            ? Number(item.price)
            : null,
      }));

      const waNumber = String(
        settings?.whatsapp_number || DEFAULT_SETTINGS.whatsapp_number
      ).replace(/\D/g, '');

      if (editingOrder) {
        const { data: rpcData, error: rpcErr } = await supabase.rpc('update_order_by_customer', {
          p_order_id: editingOrder.id,
          p_token: editingOrder.token,
          p_items: dbItems,
          p_subtotal: summary.subtotal,
          p_multi_discount: summary.multi_discount,
          p_coupon_code: effectiveCoupon ? effectiveCoupon.code : null,
          p_coupon_discount: summary.coupon_discount,
          p_total: summary.total,
          p_has_unquoted_items: summary.has_unquoted_items,
        });

        if (rpcErr) throw rpcErr;
        const resObj = Array.isArray(rpcData) ? rpcData[0] : rpcData;
        if (resObj && resObj.valid === false) {
          throw new Error(resObj.reason || 'El enlace de edición expiró');
        }

        const msg = buildUpdatedOrderWhatsAppMessage({
          orderId: editingOrder.id,
          items: dbItems,
          summary,
          couponCode: effectiveCoupon?.code,
          couponDiscountPct: effectiveCoupon?.discount_pct || 0,
          settings,
        });
        const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;

        setLastWhatsAppLink({ orderId: editingOrder.id, url: waUrl, updated: true });
        onClearCart();
        setAppliedCoupon(null);
        setCouponTouched(false);
        setCouponInput('');
        setCustomerFullName('');
        setCustomerNameTouched(false);
        if (onOrderUpdated) onOrderUpdated();

        window.open(waUrl, '_blank', 'noopener,noreferrer');
        showToast(`Pedido ${formatOrderId(editingOrder.id)} actualizado · Abriendo WhatsApp`);
        return;
      }

      const orderId = generateOrderId();
      const orderStatus = summary.has_unquoted_items ? 'por_cotizar' : 'por_confirmar';

      const { error } = await supabase.from('orders').insert({
        id: orderId,
        customer_name: cleanName,
        customer_phone: null,
        status: orderStatus,
        items: dbItems,
        subtotal: summary.subtotal,
        multi_discount: summary.multi_discount,
        coupon_code: effectiveCoupon ? effectiveCoupon.code : null,
        coupon_discount: summary.coupon_discount,
        total: summary.total,
        has_unquoted_items: summary.has_unquoted_items,
        review_sent: false,
      });

      if (error) throw error;

      const msg = buildOrderWhatsAppMessage({
        orderId,
        customerName: cleanName,
        items: dbItems,
        summary,
        couponCode: effectiveCoupon?.code,
        couponDiscountPct: effectiveCoupon?.discount_pct || 0,
        settings,
      });

      const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;

      setLastWhatsAppLink({ orderId, url: waUrl, updated: false });
      onClearCart();
      setAppliedCoupon(null);
      setCouponTouched(false);
      setCouponInput('');
      setCustomerFullName('');
      setCustomerNameTouched(false);

      window.open(waUrl, '_blank', 'noopener,noreferrer');
      showToast(`Pedido ${orderId} registrado · Abriendo WhatsApp`);
    } catch (err) {
      showToast(err?.message || 'No pudimos registrar el pedido. Intenta de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex justify-end"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-md h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-base font-extrabold text-neutral-950">
              {editingOrder
                ? `Editando ${formatOrderId(editingOrder.id)} (${summary.totalPairs})`
                : `Mi pedido (${summary.totalPairs})`}
            </h2>
            <p className="text-[11px] text-neutral-500">
              Sin pagos en línea · Confirmas directo en WhatsApp
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setLastWhatsAppLink(null);
              onClose();
            }}
            className="p-2 rounded-full bg-neutral-100 hover:bg-neutral-200"
            aria-label="Cerrar carrito"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Banner modo edición dentro del carrito */}
        {editingOrder && (
          <div className="px-5 py-3 bg-amber-50 border-b border-amber-200 text-xs text-amber-950 shrink-0">
            <p className="font-extrabold">
              Estás actualizando tu pedido {formatOrderId(editingOrder.id)}
            </p>
            <p className="text-[11px] mt-0.5 leading-snug">
              {editingOrder.removedOutOfStockItems?.length > 0
                ? `${editingOrder.removedOutOfStockItems
                    .map((it) => it.name)
                    .join(', ')} no está disponible. Elige otro par del catálogo o confirma solo los disponibles.`
                : 'Agrega o ajusta tus pares y confirma los cambios por WhatsApp.'}
            </p>
          </div>
        )}

        {/* Barra de progreso dinámica del descuento por compra múltiple */}
        <div className="px-5 py-3 bg-emerald-50 border-b border-emerald-100 shrink-0">
          {summary.qualifyingPairs === 0 ? (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-emerald-950">
                Agrega <strong>2 pares desde {formatCOP(minPromoPrice)}</strong> y desbloquea{' '}
                <strong>-{formatCOP(stepDiscount)}</strong> automáticamente.
              </p>
              <div className="w-full h-1.5 bg-emerald-200/80 rounded-full overflow-hidden">
                <div className="w-0 h-full bg-emerald-600 rounded-full transition-all" />
              </div>
            </div>
          ) : summary.qualifyingPairs === 1 ? (
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-emerald-950">
                ¡Te falta solo 1 par de {formatCOP(minPromoPrice)}+ para ahorrar{' '}
                {formatCOP(stepDiscount)}!
              </p>
              <div className="w-full h-1.5 bg-emerald-200 rounded-full overflow-hidden">
                <div className="w-1/2 h-full bg-emerald-600 rounded-full transition-all" />
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <p className="text-xs font-extrabold text-emerald-800">
                ¡Descuento aplicado: -{formatCOP(summary.multi_discount)} ({summary.qualifyingPairs}{' '}
                pares)!
              </p>
              <p className="text-[11px] text-emerald-700">
                Agrega otro par de {formatCOP(minPromoPrice)}+ y sube a{' '}
                <strong>-{formatCOP(summary.multi_discount + stepDiscount)}</strong>.
              </p>
              <div className="w-full h-1.5 bg-emerald-200 rounded-full overflow-hidden">
                <div className="w-full h-full bg-emerald-600 rounded-full transition-all" />
              </div>
            </div>
          )}
        </div>

        {/* Cuerpo scrollable */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {lastWhatsAppLink && cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <p className="text-base font-extrabold text-neutral-950">
                  {lastWhatsAppLink.updated
                    ? `¡Pedido ${formatOrderId(lastWhatsAppLink.orderId)} actualizado!`
                    : `¡Pedido ${lastWhatsAppLink.orderId} creado!`}
                </p>
                <p className="text-xs text-neutral-600 max-w-xs">
                  Si WhatsApp no se abrió automáticamente en una pestaña nueva, toca el botón de
                  abajo para enviar tu mensaje.
                </p>
              </div>
              <a
                href={lastWhatsAppLink.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-extrabold inline-flex items-center gap-2 shadow-md"
              >
                <ExternalLink className="w-4 h-4" />
                Abrir pedido en WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  setLastWhatsAppLink(null);
                  onClose();
                }}
                className="text-xs font-bold text-neutral-500 hover:text-neutral-900 underline"
              >
                Seguir viendo el catálogo
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <ShoppingBag className="w-10 h-10 text-neutral-300" />
              <p className="text-sm font-bold text-neutral-900">Tu pedido está vacío</p>
              <p className="text-xs text-neutral-500 max-w-xs">
                Explora el catálogo, elige tus pares favoritos y envíalos en un toque a WhatsApp.
              </p>
            </div>
          ) : (
            <>
              {cart.map((item) => {
                const hasPrice = item.price !== null && Number(item.price) > 0;
                return (
                  <div
                    key={item.key}
                    className="flex gap-3 p-3 rounded-2xl border border-neutral-100 bg-white shadow-sm"
                  >
                    <div className="w-[72px] h-[72px] rounded-xl bg-[#F5F5F7] p-1.5 shrink-0 flex items-center justify-center overflow-hidden">
                      <ShoeImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-contain"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs sm:text-sm font-bold text-neutral-950 truncate">
                          {item.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          className="text-neutral-400 hover:text-red-600 p-0.5"
                          aria-label="Eliminar par"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="text-xs text-neutral-500 mt-0.5">
                        {item.colorName} · Talla {item.size}
                      </p>

                      {!hasPrice ? (
                        <span className="inline-block text-[10px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded mt-1">
                          Por cotizar · Valor en WhatsApp
                        </span>
                      ) : Number(item.price) >= minPromoPrice ? (
                        <span className="inline-block text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded mt-1">
                          Suma para descuento -{formatCOP(stepDiscount)}
                        </span>
                      ) : (
                        <span className="inline-block text-[10px] text-neutral-400 mt-1">
                          Menor a {formatCOP(minPromoPrice)} (no suma promo)
                        </span>
                      )}

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center border border-neutral-200 rounded-lg">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            className="px-2 py-1 hover:bg-neutral-100"
                            aria-label="Disminuir cantidad"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-bold">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            className="px-2 py-1 hover:bg-neutral-100"
                            aria-label="Aumentar cantidad"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {hasPrice ? (
                          <span className="text-sm font-bold text-neutral-950">
                            {formatCOP(Number(item.price) * item.qty)}
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-amber-800">Por cotizar</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Cupón de reseña (2% OFF) validado en Supabase */}
              <div className="pt-2">
                <label className="block text-[11px] font-bold text-neutral-500 uppercase mb-1.5">
                  Cupón de reseña ({reviewPct}% OFF)
                </label>
                {effectiveCoupon ? (
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                    <span className="font-bold text-emerald-900 inline-flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5" />
                      {effectiveCoupon.code} ({effectiveCoupon.discount_pct}% OFF activo)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCouponTouched(true);
                        setAppliedCoupon(null);
                        setCouponInput('');
                      }}
                      className="text-[11px] font-bold text-emerald-800 underline"
                    >
                      Quitar
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Ej: JR-4821"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="flex-1 bg-[#F5F5F7] rounded-xl px-3 py-2 text-xs font-bold uppercase outline-none focus:ring-2 focus:ring-neutral-900"
                    />
                    <button
                      type="button"
                      disabled={validatingCoupon}
                      onClick={handleValidateCoupon}
                      className="px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold disabled:opacity-60"
                    >
                      {validatingCoupon ? 'Validando...' : 'Aplicar'}
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Resumen, Nombre completo obligatorio y Envío a WhatsApp */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-neutral-200 bg-white space-y-3 shrink-0">
            <div className="space-y-1.5 text-sm">
              {summary.subtotal > 0 && (
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal confirmado</span>
                  <span className="font-semibold text-neutral-900">
                    {formatCOP(summary.subtotal)}
                  </span>
                </div>
              )}

              {summary.unpricedPairs > 0 && (
                <div className="flex justify-between text-amber-800 font-semibold">
                  <span>Pares por cotizar</span>
                  <span>
                    {summary.unpricedPairs} {summary.unpricedPairs === 1 ? 'par' : 'pares'}
                  </span>
                </div>
              )}

              {summary.multi_discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Descuento compra múltiple ({summary.qualifyingPairs} pares)</span>
                  <span>-{formatCOP(summary.multi_discount)}</span>
                </div>
              )}

              {summary.coupon_discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Cupón reseña ({effectiveCoupon?.discount_pct || reviewPct}%)</span>
                  <span>-{formatCOP(summary.coupon_discount)}</span>
                </div>
              )}

              {summary.has_unquoted_items && (
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/80 text-[11px] text-amber-950 leading-relaxed">
                  Si los pares por cotizar cuestan <strong>{formatCOP(minPromoPrice)} o más</strong>
                  , sumarán automáticamente al descuento por compra múltiple al confirmar en el chat.
                </div>
              )}

              <div className="flex justify-between text-base font-extrabold text-neutral-950 pt-2 border-t border-neutral-100">
                <span>Total estimado</span>
                <span>
                  {summary.has_unquoted_items && summary.subtotal > 0
                    ? `${formatCOP(summary.total)} + por cotizar`
                    : summary.has_unquoted_items
                    ? 'Por cotizar en WhatsApp'
                    : formatCOP(summary.total)}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                Nombre completo *
              </label>
              <input
                type="text"
                placeholder="Ej: Laura Sofía Martínez"
                value={effectiveCustomerName}
                onChange={(e) => {
                  setCustomerNameTouched(true);
                  setCustomerFullName(e.target.value);
                  if (customerNameError) setCustomerNameError(false);
                }}
                className={`w-full rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold outline-none border transition-colors ${
                  customerNameError
                    ? 'bg-red-50 border-red-400 text-red-950'
                    : 'bg-[#F5F5F7] border-neutral-200 focus:bg-white focus:border-neutral-950'
                }`}
              />
              {customerNameError && (
                <p className="text-[11px] text-red-600 font-semibold mt-1">
                  Escribe tu nombre completo para identificar tu pedido.
                </p>
              )}
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleSendToWhatsApp}
              className="w-full py-3.5 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all active:scale-[0.99] disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {editingOrder ? 'Actualizando pedido...' : 'Registrando pedido...'}
                </>
              ) : (
                <>
                  <MessageCircle className="w-5 h-5" />
                  {editingOrder
                    ? 'Actualizar pedido y enviar por WhatsApp'
                    : 'Enviar pedido por WhatsApp'}
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
