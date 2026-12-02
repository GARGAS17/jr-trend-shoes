import { normalizeText } from './supabase.js';

export const DEFAULT_SETTINGS = {
  id: 1,
  store_name: 'JR Trend Shoes',
  whatsapp_number: '573005190635',
  instagram_handle: 'jr.trend.shoes',
  location_text: 'Valledupar - Cesar · Envíos nacionales',
  promo_min_price: 110000,
  promo_step_discount: 10000,
  review_discount_pct: 2,
};

export const CATEGORIES = ['Urbanos', 'Clásicos', 'Deportivos', 'Running'];
export const GENDERS = ['Hombre', 'Mujer', 'Unisex'];
export const ALL_SIZES = ['35', '36', '37', '38', '39', '40', '41', '42', '43'];

export const SIZE_TEMPLATES = {
  hombre: ['37', '38', '39', '40', '41', '42'],
  dama: ['35', '36', '37', '38', '39'],
  unisex: ['35', '36', '37', '38', '39', '40', '41', '42'],
};

export const BRAND_STYLES = {
  nike: { label: 'NIKE', style: 'italic font-black tracking-tighter' },
  adidas: { label: 'adidas', style: 'font-extrabold tracking-tight lowercase' },
  'new balance': { label: 'NB', style: 'font-black italic tracking-tighter' },
  jordan: { label: 'JORDAN', style: 'font-black tracking-widest text-xs' },
  puma: { label: 'PUMA', style: 'font-black tracking-wide' },
  lacoste: { label: 'LACOSTE', style: 'font-bold tracking-widest text-xs' },
  reebok: { label: 'Reebok', style: 'font-extrabold italic tracking-tight' },
  fila: { label: 'FILA', style: 'font-black tracking-widest' },
  converse: { label: 'CONVERSE', style: 'font-bold tracking-widest text-xs' },
  vans: { label: 'VANS', style: 'font-black tracking-tight' },
  asics: { label: 'asics', style: 'font-extrabold italic tracking-tight lowercase' },
  'under armour': { label: 'UNDER ARMOUR', style: 'font-black tracking-wider text-xs' },
};

export const COLOR_FILTERS = [
  { id: 'blanco', label: 'Blanco', hex: '#FFFFFF', match: ['blanco', 'hueso', 'crema', 'marfil', 'off white'] },
  { id: 'negro', label: 'Negro', hex: '#18181B', match: ['negro', 'carbon', 'panda', 'oscuro', 'grafito', 'mate'] },
  { id: 'gris', label: 'Gris', hex: '#9CA3AF', match: ['gris', 'plata', 'niebla', 'humo', 'plomo'] },
  { id: 'azul', label: 'Azul', hex: '#2563EB', match: ['azul', 'marino', 'celeste', 'cielo', 'rey', 'petroleo'] },
  { id: 'rojo', label: 'Rojo', hex: '#DC2626', match: ['rojo', 'vino', 'vinotinto', 'burdeos', 'carmesi'] },
  { id: 'verde', label: 'Verde', hex: '#15803D', match: ['verde', 'oliva', 'bosque', 'lima', 'menta'] },
  { id: 'beige', label: 'Beige / Café', hex: '#D6C7B2', match: ['beige', 'arena', 'cafe', 'marron', 'bronce', 'caramelo', 'camel'] },
  { id: 'rosa', label: 'Rosa', hex: '#F472B6', match: ['rosa', 'rosado', 'pastel', 'fucsia', 'lila'] },
];

export const SIZE_TABLES = {
  caballero: [
    { co: '37', selectSizes: ['37'], us: '7', eur: '40', cm: 25 },
    { co: '38', selectSizes: ['38'], us: '8', eur: '41', cm: 26 },
    { co: '39', selectSizes: ['39'], us: '8,5 / 9', eur: '42', cm: 26.5 },
    { co: '40', selectSizes: ['40'], us: '9,5', eur: '43', cm: 27 },
    { co: '41 / 42', selectSizes: ['41', '42'], us: '10 / 10,5', eur: '44', cm: 28 },
  ],
  dama: [
    { co: '35', selectSizes: ['35'], us: '5 / 5,5', eur: '36', cm: 22.5 },
    { co: '36', selectSizes: ['36'], us: '6 / 6,5', eur: '37', cm: 23.5 },
    { co: '37', selectSizes: ['37'], us: '7 / 7,5', eur: '38', cm: 24 },
    { co: '38', selectSizes: ['38'], us: '8', eur: '39', cm: 25 },
    { co: '39', selectSizes: ['39'], us: '8,5 / 9', eur: '40', cm: 26 },
  ],
};

export const ORDER_STATUS_META = {
  por_cotizar: {
    label: 'Por cotizar',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  por_confirmar: {
    label: 'Por confirmar',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-200',
  },
  confirmado: {
    label: 'Confirmado',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  encargado: {
    label: 'Encargado',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  },
  cobrado: {
    label: 'Cobrado ✓',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  cancelado: {
    label: 'Cancelado',
    badgeClass: 'bg-neutral-200 text-neutral-600 border-neutral-300',
  },
};

export function formatCOP(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '$ 0';
  }
  return '$ ' + Math.round(Number(value)).toLocaleString('es-CO');
}

export function formatInstagram(handle = 'jr.trend.shoes') {
  const clean = String(handle || 'jr.trend.shoes').trim().replace(/^@+/, '');
  return {
    clean,
    handle: `@${clean}`,
    url: `https://instagram.com/${clean}`,
  };
}

export function formatOrderId(id = '') {
  const str = String(id || '').trim();
  if (!str) return '';
  return str.startsWith('#') ? str : `#${str}`;
}

export function generateOrderId() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `#PED-${num}`;
}

export function generateCouponCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `JR-${suffix}`;
}

export function getProductVariants(product) {
  if (!Array.isArray(product?.variants)) return [];
  return product.variants.filter(Boolean);
}

export function getProductSizes(product) {
  if (!Array.isArray(product?.sizes)) return [];
  return product.sizes.map((s) => String(s)).sort((a, b) => Number(a) - Number(b));
}

export function getProductReviews(product) {
  if (!Array.isArray(product?.reviews)) return [];
  return product.reviews.filter(Boolean);
}

export function getBrandDisplay(brandName = '') {
  const key = normalizeText(brandName);
  const preset = BRAND_STYLES[key];
  if (preset) return preset;
  return {
    label: brandName || 'Marca',
    style: 'font-extrabold tracking-tight',
  };
}

export function formatOrderDate(isoString) {
  if (!isoString) return 'Reciente';
  try {
    const date = new Date(isoString);
    return date.toLocaleString('es-CO', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Reciente';
  }
}

/**
 * Calcula subtotal, descuento por compra múltiple desde promo_min_price,
 * descuento por cupón de reseña y total final.
 */
export function calculateOrderSummary(
  items = [],
  settings = DEFAULT_SETTINGS,
  couponDiscountPct = 0
) {
  const minPrice = Number(settings?.promo_min_price ?? DEFAULT_SETTINGS.promo_min_price);
  const stepDiscount = Number(
    settings?.promo_step_discount ?? DEFAULT_SETTINGS.promo_step_discount
  );

  let totalPairs = 0;
  let unpricedPairs = 0;
  let qualifyingPairs = 0;
  let subtotal = 0;

  for (const item of items) {
    const qty = Math.max(1, Number(item.qty) || 1);
    const hasPrice = item.price !== null && item.price !== undefined && Number(item.price) > 0;
    const unitPrice = hasPrice ? Number(item.price) : 0;

    totalPairs += qty;
    if (!hasPrice) {
      unpricedPairs += qty;
    } else {
      subtotal += unitPrice * qty;
      if (unitPrice >= minPrice) {
        qualifyingPairs += qty;
      }
    }
  }

  const multi_discount = qualifyingPairs >= 2 ? (qualifyingPairs - 1) * stepDiscount : 0;
  const afterMulti = Math.max(0, subtotal - multi_discount);
  const pct = Math.max(0, Number(couponDiscountPct) || 0);
  const coupon_discount = pct > 0 ? Math.round((afterMulti * pct) / 100) : 0;
  const total = Math.max(0, afterMulti - coupon_discount);

  return {
    totalPairs,
    unpricedPairs,
    has_unquoted_items: unpricedPairs > 0,
    qualifyingPairs,
    subtotal,
    multi_discount,
    coupon_discount,
    total,
  };
}

export function buildOrderWhatsAppMessage({
  orderId,
  customerName,
  items,
  summary,
  couponCode,
  couponDiscountPct = 0,
  settings = DEFAULT_SETTINGS,
}) {
  const storeName = settings?.store_name || DEFAULT_SETTINGS.store_name;
  const pricedItems = items.filter((it) => it.price !== null && Number(it.price) > 0);
  const unpricedItems = items.filter((it) => it.price === null || Number(it.price) <= 0);

  const lines = [
    `Hola ${storeName} 👟 Soy *${customerName}* y armé mi pedido *${formatOrderId(orderId)}* desde el catálogo:`,
    '',
  ];

  if (pricedItems.length > 0) {
    lines.push('*Pares con precio:*');
    pricedItems.forEach((item, idx) => {
      lines.push(
        `${idx + 1}. *${item.name}* (${item.colorName || 'Color'}) - Talla ${item.size} x${item.qty} = ${formatCOP(
          Number(item.price) * Number(item.qty)
        )}`
      );
    });
    lines.push('');
  }

  if (unpricedItems.length > 0) {
    lines.push('*Pares por cotizar:*');
    unpricedItems.forEach((item, idx) => {
      lines.push(
        `${idx + 1}. *${item.name}* (${item.colorName || 'Color'}) - Talla ${item.size} x${item.qty} - [PRECIO POR CONFIRMAR]`
      );
    });
    lines.push('');
  }

  if (pricedItems.length > 0) {
    lines.push(`Subtotal confirmado: ${formatCOP(summary.subtotal)}`);
    if (summary.multi_discount > 0) {
      lines.push(`Descuento compra múltiple: -${formatCOP(summary.multi_discount)}`);
    }
    if (summary.coupon_discount > 0 && couponCode) {
      lines.push(
        `Cupón ${couponCode} (${couponDiscountPct || settings?.review_discount_pct || 2}% OFF): -${formatCOP(
          summary.coupon_discount
        )}`
      );
    }
  }

  if (summary.has_unquoted_items && pricedItems.length > 0) {
    lines.push(
      `*Total parcial: ${formatCOP(summary.total)} + ${summary.unpricedPairs} par(es) por cotizar*`
    );
  } else if (summary.has_unquoted_items) {
    lines.push('*Total: Por cotizar en WhatsApp*');
  } else {
    lines.push(`*Total estimado: ${formatCOP(summary.total)}*`);
  }

  lines.push('');
  lines.push(
    summary.has_unquoted_items
      ? 'Quedo atento al valor de los pares por cotizar para confirmar el encargo.'
      : 'Quedo atento para confirmar disponibilidad y despacho.'
  );

  return lines.join('\n');
}

export function buildQuoteWhatsAppMessage({ order, settings = DEFAULT_SETTINGS }) {
  const items = Array.isArray(order?.items) ? order.items : [];
  const listText = items
    .map(
      (it) =>
        `• *${it.name}* (${it.colorName || 'Color'}, Talla ${it.size} x${it.qty}): ${
          it.price ? formatCOP(it.price * it.qty) : 'Por cotizar'
        }`
    )
    .join('\n');

  const lines = [
    `Hola ${order.customer_name} 👋, ya tenemos la cotización de tu pedido *${formatOrderId(order.id)}* en ${
      settings?.store_name || DEFAULT_SETTINGS.store_name
    }:`,
    '',
    listText,
    '',
  ];

  if (Number(order.multi_discount) > 0) {
    lines.push(`Descuento compra múltiple: *-${formatCOP(order.multi_discount)}*`);
  }
  if (Number(order.coupon_discount) > 0) {
    lines.push(`Cupón aplicado (${order.coupon_code}): *-${formatCOP(order.coupon_discount)}*`);
  }
  lines.push(`*Total definitivo: ${formatCOP(order.total)}*`);
  lines.push('');
  lines.push('¿Confirmas que los encarguemos? 👟');

  return lines.join('\n');
}

export function buildReviewWhatsAppMessage({
  order,
  couponCode,
  settings = DEFAULT_SETTINGS,
}) {
  const storeName = settings?.store_name || DEFAULT_SETTINGS.store_name;
  const pct = settings?.review_discount_pct || 2;
  const ig = formatInstagram(settings?.instagram_handle);

  return `Hola ${order.customer_name} 🙌 ¡Gracias por tu compra *${formatOrderId(
    order.id
  )}* en ${storeName}! Cuéntanos qué tal te quedaron tus zapatos respondiendo con una breve reseña y usa tu código único *${couponCode}* para obtener *${pct}% de descuento* en tu próxima compra 👟✨\n\nSíguenos en Instagram (${ig.handle}) para ver nuevos ingresos y envíos reales.`;
}

export function isVariantAvailable(variant) {
  return variant?.available !== false;
}

export function getFirstAvailableVariantIndex(variants = []) {
  if (!Array.isArray(variants) || variants.length === 0) return 0;
  const idx = variants.findIndex((v) => v?.available !== false);
  return idx >= 0 ? idx : 0;
}

export function resolveOrderCouponPct(order, settings = DEFAULT_SETTINGS) {
  if (!order?.coupon_code) return 0;
  const prevAfterMulti = Math.max(
    0,
    Number(order.subtotal || 0) - Number(order.multi_discount || 0)
  );
  if (prevAfterMulti > 0 && Number(order.coupon_discount || 0) > 0) {
    return Math.round((Number(order.coupon_discount) / prevAfterMulti) * 100);
  }
  return Number(settings?.review_discount_pct || 2);
}

export function buildVariantChangeWhatsAppMessage({
  order,
  oldItem,
  newItem,
  settings = DEFAULT_SETTINGS,
}) {
  const storeName = settings?.store_name || DEFAULT_SETTINGS.store_name;
  const lines = [
    `Hola ${order.customer_name} 👋, actualizamos tu pedido *${formatOrderId(
      order.id
    )}* en ${storeName}:`,
    '',
    `• *${newItem.name}*`,
    `  Antes: ${oldItem.colorName} · Talla ${oldItem.size}`,
    `  Ahora: *${newItem.colorName}* · *Talla ${newItem.size}*`,
    '',
    `Total actualizado: *${
      order.has_unquoted_items && Number(order.subtotal || 0) === 0
        ? 'Por cotizar'
        : formatCOP(order.total)
    }*`,
    '',
    '¿Nos confirmas si te parece bien este cambio para continuar con tu pedido? 👟',
  ];
  return lines.join('\n');
}

export function buildOutOfStockLinkWhatsAppMessage({ order, item, editUrl }) {
  return `Hola ${order.customer_name}, consulté con bodega y la referencia ${item.name} está agotada por el momento. Ingresa a este enlace para cambiarla por otro modelo (tus demás pares siguen guardados en tu pedido ${formatOrderId(
    order.id
  )}): ${editUrl}`;
}

export function buildRemovedItemWhatsAppMessage({
  order,
  removedItem,
  settings = DEFAULT_SETTINGS,
}) {
  const storeName = settings?.store_name || DEFAULT_SETTINGS.store_name;
  const remainingItems = Array.isArray(order?.items) ? order.items : [];
  const lines = [
    `Hola ${order.customer_name} 👋, quitamos *${removedItem.name}* (${removedItem.colorName}, Talla ${removedItem.size}) de tu pedido *${formatOrderId(
      order.id
    )}* en ${storeName}.`,
    '',
    '*Pares que quedan en tu pedido:*',
    ...remainingItems.map(
      (it, idx) =>
        `${idx + 1}. *${it.name}* (${it.colorName}, Talla ${it.size} x${it.qty}) - ${
          it.price ? formatCOP(Number(it.price) * Number(it.qty || 1)) : 'Por cotizar'
        }`
    ),
    '',
  ];

  if (Number(order.multi_discount) > 0) {
    lines.push(`Descuento compra múltiple: -${formatCOP(order.multi_discount)}`);
  }
  if (Number(order.coupon_discount) > 0) {
    lines.push(`Cupón (${order.coupon_code}): -${formatCOP(order.coupon_discount)}`);
  }

  lines.push(
    `*Nuevo total: ${
      order.has_unquoted_items && Number(order.subtotal || 0) === 0
        ? 'Por cotizar'
        : order.has_unquoted_items
        ? `${formatCOP(order.total)} + por cotizar`
        : formatCOP(order.total)
    }*`
  );
  lines.push('');
  lines.push('¿Nos confirmas para seguir con el despacho? 👟');
  return lines.join('\n');
}

export function buildUpdatedOrderWhatsAppMessage({
  orderId,
  items,
  summary,
  couponCode,
  couponDiscountPct = 0,
  settings = DEFAULT_SETTINGS,
}) {
  const pricedItems = items.filter((it) => it.price !== null && Number(it.price) > 0);
  const unpricedItems = items.filter((it) => it.price === null || Number(it.price) <= 0);

  const lines = [
    `Hola, ya actualicé mi pedido *${formatOrderId(orderId)}* con mis nuevos pares:`,
    '',
  ];

  if (pricedItems.length > 0) {
    pricedItems.forEach((item, idx) => {
      lines.push(
        `${idx + 1}. *${item.name}* (${item.colorName || 'Color'}) - Talla ${item.size} x${item.qty} = ${formatCOP(
          Number(item.price) * Number(item.qty)
        )}`
      );
    });
  }

  if (unpricedItems.length > 0) {
    if (pricedItems.length > 0) lines.push('');
    lines.push('*Pares por cotizar:*');
    unpricedItems.forEach((item, idx) => {
      lines.push(
        `${idx + 1}. *${item.name}* (${item.colorName || 'Color'}) - Talla ${item.size} x${item.qty} - [PRECIO POR CONFIRMAR]`
      );
    });
  }

  lines.push('');
  if (pricedItems.length > 0) {
    lines.push(`Subtotal: ${formatCOP(summary.subtotal)}`);
    if (summary.multi_discount > 0) {
      lines.push(`Descuento compra múltiple: -${formatCOP(summary.multi_discount)}`);
    }
    if (summary.coupon_discount > 0 && couponCode) {
      lines.push(
        `Cupón ${couponCode} (${couponDiscountPct || settings?.review_discount_pct || 2}% OFF): -${formatCOP(
          summary.coupon_discount
        )}`
      );
    }
  }

  if (summary.has_unquoted_items && pricedItems.length > 0) {
    lines.push(
      `*Total actualizado: ${formatCOP(summary.total)} + ${summary.unpricedPairs} par(es) por cotizar*`
    );
  } else if (summary.has_unquoted_items) {
    lines.push('*Total actualizado: Por cotizar en WhatsApp*');
  } else {
    lines.push(`*Total actualizado: ${formatCOP(summary.total)}*`);
  }

  return lines.join('\n');
}
