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
  Sparkles,
  Star,
  Plus,
  Minus,
  Trash2,
  Info,
  ShieldCheck,
  TrendingUp,
  Upload,
  Wand2,
  Eye,
  EyeOff,
  AlertCircle,
  Package,
  Truck,
  DollarSign,
  BarChart3,
  ArrowLeft,
  ArrowLeftRight,
  Ruler,
  Pencil,
  Copy,
  ExternalLink,
  Tag,
  CheckCircle2,
  Clock
} from 'lucide-react';

// ============================================================================
// CONSTANTES DE NEGOCIO Y UTILIDADES
// ============================================================================
const PROMO_MIN_PRICE = 110000;
const PROMO_STEP_DISCOUNT = 10000;
const REVIEW_COUPON_CODE = 'RESENA2';
const REVIEW_COUPON_PERCENT = 0.02;
const STORE_WHATSAPP_NUMBER = '573005190635';
const STORE_BRAND_NAME = 'JR Trend Shoes';
const STORE_INSTAGRAM_HANDLE = '@jr.trend.shoes';
const STORE_INSTAGRAM_URL = 'https://www.instagram.com/jr.trend.shoes/';
const STORE_LOCATION_TEXT = 'Valledupar - Cesar · Envíos nacionales';

// Ícono SVG de Instagram para evitar problemas de compatibilidad
const InstagramIcon = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

// Monograma inspirado en el logo oficial de JR Trend Shoes
const BrandLogo = ({ size = 'md' }) => {
  const dims = size === 'lg' ? 'w-12 h-12 text-base' : 'w-9 h-9 text-xs';
  return (
    <div
      className={`${dims} rounded-full bg-[#F7F3EC] border border-[#DFD3C3] text-[#9A7F62] flex flex-col items-center justify-center shrink-0 leading-none shadow-sm`}
    >
      <span className="font-serif font-bold tracking-tight">JR</span>
      <span className="text-[6px] tracking-widest uppercase font-semibold mt-0.5 text-[#A99278]">
        SHOES
      </span>
    </div>
  );
};

const BRANDS = [
  { id: 'Nike', label: 'NIKE', style: 'italic font-black tracking-tighter' },
  { id: 'Adidas', label: 'adidas', style: 'font-extrabold tracking-tight lowercase' },
  { id: 'New Balance', label: 'NB', sub: 'New Balance', style: 'font-black italic tracking-tighter' },
  { id: 'Jordan', label: 'JORDAN', style: 'font-black tracking-widest text-xs' },
  { id: 'Puma', label: 'PUMA', style: 'font-black tracking-wide' },
  { id: 'Converse', label: 'CONVERSE', style: 'font-bold tracking-widest text-xs' },
  { id: 'Reebok', label: 'Reebok', style: 'font-extrabold italic tracking-tight' }
];

const ALL_SIZES = [35, 36, 37, 38, 39, 40, 41, 42, 43];

const COLOR_FILTERS = [
  { id: 'blanco', label: 'Blanco', hex: '#FFFFFF', match: ['blanco', 'hueso', 'crema', 'marfil'] },
  { id: 'negro', label: 'Negro', hex: '#18181B', match: ['negro', 'carbon', 'panda', 'oscuro'] },
  { id: 'gris', label: 'Gris', hex: '#9CA3AF', match: ['gris', 'plata', 'niebla'] },
  { id: 'azul', label: 'Azul', hex: '#2563EB', match: ['azul', 'marino', 'celeste', 'cielo'] },
  { id: 'rojo', label: 'Rojo', hex: '#DC2626', match: ['rojo', 'vino', 'vinotinto', 'burdeos'] },
  { id: 'verde', label: 'Verde', hex: '#15803D', match: ['verde', 'oliva', 'bosque'] },
  { id: 'beige', label: 'Beige / Café', hex: '#D6C7B2', match: ['beige', 'arena', 'cafe', 'marron', 'bronce'] },
  { id: 'rosa', label: 'Rosa', hex: '#F472B6', match: ['rosa', 'rosado', 'pastel'] }
];

// Tablas oficiales de tallas proporcionadas por la tienda (Caballero y Dama)
const SIZE_TABLES = {
  caballero: [
    { co: '37', selectValue: 37, us: '7', eur: '40', cm: 25 },
    { co: '38', selectValue: 38, us: '8', eur: '41', cm: 26 },
    { co: '39', selectValue: 39, us: '8,5 / 9', eur: '42', cm: 26.5 },
    { co: '40', selectValue: 40, us: '9,5', eur: '43', cm: 27 },
    { co: '41 / 42', selectValue: 41, us: '10 / 10,5', eur: '44', cm: 28 }
  ],
  dama: [
    { co: '35', selectValue: 35, us: '5 / 5,5', eur: '36', cm: 22.5 },
    { co: '36', selectValue: 36, us: '6 / 6,5', eur: '37', cm: 23.5 },
    { co: '37', selectValue: 37, us: '7 / 7,5', eur: '38', cm: 24 },
    { co: '38', selectValue: 38, us: '8', eur: '39', cm: 25 },
    { co: '39', selectValue: 39, us: '8,5 / 9', eur: '40', cm: 26 }
  ]
};

const formatCOP = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '$ 0';
  return '$ ' + Math.round(Number(value)).toLocaleString('es-CO');
};

/**
 * Normaliza texto eliminando tildes, signos diacríticos y mayúsculas
 * para evitar conflictos de búsqueda (ej. "Maria" encuentra "María").
 */
const normalizeSearchText = (text = '') => {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
};

/**
 * Calcula de forma centralizada el resumen de cualquier carrito o pedido,
 * separando los pares con precio confirmado de los pares "Por cotizar"
 * y aplicando la dinámica de descuento por compra múltiple (>= $110.000).
 */
const calculateItemsSummary = (items = [], couponApplied = false) => {
  const totalPairs = items.reduce((acc, item) => acc + item.qty, 0);
  const unpricedPairs = items.reduce(
    (acc, item) => (!item.price || Number(item.price) <= 0 ? acc + item.qty : acc),
    0
  );
  const pricedSubtotal = items.reduce(
    (acc, item) => (item.price && Number(item.price) > 0 ? acc + Number(item.price) * item.qty : acc),
    0
  );
  const qualifyingPairs = items.reduce(
    (acc, item) =>
      item.price && Number(item.price) >= PROMO_MIN_PRICE ? acc + item.qty : acc,
    0
  );
  const volumeDiscount =
    qualifyingPairs >= 2 ? (qualifyingPairs - 1) * PROMO_STEP_DISCOUNT : 0;

  const afterVolume = Math.max(0, pricedSubtotal - volumeDiscount);
  const reviewDiscount = couponApplied ? Math.round(afterVolume * REVIEW_COUPON_PERCENT) : 0;
  const total = Math.max(0, afterVolume - reviewDiscount);

  return {
    totalPairs,
    unpricedPairs,
    hasUnpriced: unpricedPairs > 0,
    qualifyingPairs,
    subtotal: pricedSubtotal,
    volumeDiscount,
    reviewDiscount,
    total
  };
};

/**
 * Procesa una imagen subida: la redimensiona a un dataURL ligero y extrae un
 * color dominante aproximado para etiquetar la variante de color automáticamente.
 */
const processImageFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagen inválido'));
      img.onload = () => {
        const maxDim = 640;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#F5F5F7';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        // Muestra del centro de la imagen para estimar tono del calzado
        let detectedHex = '#18181B';
        let detectedColorName = 'Negro / Combinado';
        try {
          const sampleSize = 24;
          const sx = Math.max(0, Math.floor(width * 0.3));
          const sy = Math.max(0, Math.floor(height * 0.3));
          const sw = Math.max(1, Math.min(sampleSize, width - sx));
          const sh = Math.max(1, Math.min(sampleSize, height - sy));
          const pixels = ctx.getImageData(sx, sy, sw, sh).data;
          let r = 0;
          let g = 0;
          let b = 0;
          let count = 0;
          for (let i = 0; i < pixels.length; i += 4) {
            r += pixels[i];
            g += pixels[i + 1];
            b += pixels[i + 2];
            count++;
          }
          if (count > 0) {
            r = Math.round(r / count);
            g = Math.round(g / count);
            b = Math.round(b / count);
            detectedHex =
              '#' +
              [r, g, b]
                .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0'))
                .join('');
            const brightness = (r * 299 + g * 587 + b * 114) / 1000;
            if (brightness > 210) detectedColorName = 'Blanco / Hueso';
            else if (brightness < 65) detectedColorName = 'Negro Total';
            else if (r > g + 35 && r > b + 35) detectedColorName = 'Rojo / Vinotinto';
            else if (b > r + 25 && b > g + 15) detectedColorName = 'Azul Marino';
            else if (g > r + 20 && g > b + 20) detectedColorName = 'Verde Oliva';
            else if (r > 170 && g > 140 && b < 130) detectedColorName = 'Beige / Arena';
            else detectedColorName = 'Gris / Plata';
          }
        } catch {
          // Fallback silencioso si el navegador restringe getImageData
        }

        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        const base64 = dataUrl.split(',')[1] || '';
        resolve({ dataUrl, base64, detectedHex, detectedColorName });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

/**
 * Analiza una foto de zapato con Gemini API (si el usuario ingresó una API Key
 * gratuita de Google AI Studio) o usa un motor heurístico local inteligente para
 * que las pruebas en el prototipo siempre funcionen sin costo ni bloqueos.
 */
const analyzeShoeImageWithAI = async (file, processed, apiKey = '') => {
  const cleanFileName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();

  if (apiKey && apiKey.trim().length > 10) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          apiKey.trim()
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text:
                      'Analiza esta foto de calzado para una tienda en Colombia. Responde SOLO un JSON válido sin bloques markdown con las claves: {"brand":"Nike|Adidas|New Balance|Jordan|Puma|Converse|Reebok|Otra","model":"Nombre corto del modelo","colorName":"Nombre del color en español","hex":"#RRGGBB","category":"Urbanos|Clásicos|Deportivos|Running","gender":"Hombre|Mujer|Unisex"}.'
                  },
                  {
                    inline_data: {
                      mime_type: 'image/jpeg',
                      data: processed.base64
                    }
                  }
                ]
              }
            ]
          })
        }
      );
      if (response.ok) {
        const json = await response.json();
        const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const match = rawText.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          if (parsed.brand && parsed.model) {
            return {
              brand: parsed.brand,
              model: parsed.model,
              colorName: parsed.colorName || processed.detectedColorName,
              hex: /^#[0-9A-Fa-f]{6}$/.test(parsed.hex) ? parsed.hex : processed.detectedHex,
              category: parsed.category || 'Urbanos',
              gender: parsed.gender || 'Unisex',
              source: 'Gemini Flash AI'
            };
          }
        }
      }
    } catch {
      // Si falla la red o cuota, continúa con el análisis local
    }
  }

  // Motor local de inferencia por nombre de archivo + análisis de píxeles
  await new Promise((r) => setTimeout(r, 450));
  const norm = normalizeSearchText(cleanFileName);
  let brand = 'Adidas';
  if (norm.includes('nike') || norm.includes('air') || norm.includes('dunk') || norm.includes('pegasus')) {
    brand = 'Nike';
  } else if (norm.includes('jordan') || norm.includes('retro')) {
    brand = 'Jordan';
  } else if (norm.includes('balance') || norm.includes('9060') || norm.includes('550') || norm.includes('530')) {
    brand = 'New Balance';
  } else if (norm.includes('puma') || norm.includes('suede')) {
    brand = 'Puma';
  } else if (norm.includes('converse') || norm.includes('chuck')) {
    brand = 'Converse';
  } else if (norm.includes('reebok')) {
    brand = 'Reebok';
  } else if (norm.includes('samba') || norm.includes('campus') || norm.includes('gazelle') || norm.includes('response') || norm.includes('adidas')) {
    brand = 'Adidas';
  }

  let model = 'Response Pro';
  if (norm.includes('samba')) model = 'Samba OG';
  else if (norm.includes('campus')) model = 'Campus 00s';
  else if (norm.includes('gazelle')) model = 'Gazelle Bold';
  else if (norm.includes('force')) model = 'Air Force 1 Low';
  else if (norm.includes('dunk')) model = 'Dunk Low';
  else if (norm.includes('9060')) model = '9060 Street';
  else if (norm.includes('550')) model = '550 Classic';
  else if (norm.includes('jordan')) model = '1 Retro High';
  else if (norm.includes('suede')) model = 'Suede Classic';
  else if (cleanFileName.length >= 4 && !/^(img|whatsapp|photo|foto|image|pxl|dsc)/i.test(cleanFileName)) {
    model = cleanFileName
      .replace(new RegExp(brand, 'ig'), '')
      .replace(/\b(negro|blanco|gris|azul|rojo|verde|beige|rosa|color|foto|1|2|3|4)\b/gi, '')
      .trim() || 'Runner Edition';
  }

  const category =
    norm.includes('run') || norm.includes('pegasus') || norm.includes('response')
      ? 'Running'
      : norm.includes('samba') || norm.includes('gazelle') || norm.includes('550')
      ? 'Clásicos'
      : 'Urbanos';

  return {
    brand,
    model,
    colorName: processed.detectedColorName,
    hex: processed.detectedHex,
    category,
    gender: 'Unisex',
    source: 'IA Local (Prototipo)'
  };
};

// ============================================================================
// CATÁLOGO INICIAL (CON VENTAS REALES Y MODELOS "CONSULTAR PRECIO")
// ============================================================================
const INITIAL_PRODUCTS = [
  {
    id: 'p1',
    name: 'Adidas Samba OG Classic',
    brand: 'Adidas',
    category: 'Clásicos',
    gender: 'Unisex',
    price: 135000,
    published: true,
    silhouette: 'retro-low',
    bestseller: true,
    soldCount: 28,
    lastSoldAt: 10,
    rating: 4.9,
    reviewCount: 64,
    fitStats: { small: 4, trueToSize: 92, large: 4 },
    sizes: [35, 36, 37, 38, 39, 40, 41, 42],
    colors: [
      { id: 'blanco-negro', name: 'Blanco / Negro', hex: '#F3F4F6', upper: '#FFFFFF', secondary: '#E5E7EB', accent: '#18181B', sole: '#B47B46', laces: '#FFFFFF' },
      { id: 'negro-blanco', name: 'Negro / Blanco', hex: '#18181B', upper: '#18181B', secondary: '#27272A', accent: '#FFFFFF', sole: '#B47B46', laces: '#18181B' },
      { id: 'vinotinto', name: 'Vinotinto / Crema', hex: '#7F1D1D', upper: '#7F1D1D', secondary: '#991B1B', accent: '#FEF3C7', sole: '#B47B46', laces: '#FEF3C7' },
      { id: 'verde-bosque', name: 'Verde Bosque', hex: '#14532D', upper: '#14532D', secondary: '#166534', accent: '#FFFFFF', sole: '#B47B46', laces: '#FFFFFF' }
    ],
    reviews: [
      { user: 'Laura M.', city: 'Medellín', rating: 5, date: 'Hace 2 días', text: 'La horma es exacta a la talla colombiana, súper cómodos y llegaron idénticos a la foto.' },
      { user: 'Santiago R.', city: 'Bogotá', rating: 5, date: 'Hace 1 semana', text: 'Pedí dos pares con un amigo y nos descontaron los $10.000 de una. Recomendados.' }
    ]
  },
  {
    id: 'p2',
    name: 'Nike Air Force 1 Low Urban',
    brand: 'Nike',
    category: 'Urbanos',
    gender: 'Unisex',
    price: 145000,
    published: true,
    silhouette: 'air-street',
    bestseller: true,
    soldCount: 24,
    lastSoldAt: 9,
    rating: 4.9,
    reviewCount: 82,
    fitStats: { small: 3, trueToSize: 93, large: 4 },
    sizes: [36, 37, 38, 39, 40, 41, 42, 43],
    colors: [
      { id: 'blanco-total', name: 'Blanco Total', hex: '#FFFFFF', upper: '#FFFFFF', secondary: '#F3F4F6', accent: '#E5E7EB', sole: '#FFFFFF', laces: '#FFFFFF' },
      { id: 'azul-rey', name: 'Blanco / Azul Rey', hex: '#2563EB', upper: '#FFFFFF', secondary: '#E5E7EB', accent: '#2563EB', sole: '#FFFFFF', laces: '#FFFFFF' },
      { id: 'negro-mate', name: 'Negro Mate', hex: '#18181B', upper: '#18181B', secondary: '#27272A', accent: '#3F3F46', sole: '#18181B', laces: '#18181B' }
    ],
    reviews: [
      { user: 'Camilo V.', city: 'Cali', rating: 5, date: 'Hace 4 días', text: 'Excelentes terminados, el envío fue rapidísimo y pagué al recibir.' }
    ]
  },
  {
    id: 'p3',
    name: 'New Balance 9060 Street',
    brand: 'New Balance',
    category: 'Urbanos',
    gender: 'Unisex',
    price: 165000,
    published: true,
    silhouette: 'chunky-nb',
    bestseller: true,
    soldCount: 19,
    lastSoldAt: 8,
    rating: 4.8,
    reviewCount: 47,
    fitStats: { small: 6, trueToSize: 90, large: 4 },
    sizes: [36, 37, 38, 39, 40, 41, 42, 43],
    colors: [
      { id: 'gris-plata', name: 'Gris / Plata', hex: '#9CA3AF', upper: '#D1D5DB', secondary: '#9CA3AF', accent: '#374151', sole: '#F3F4F6', laces: '#FFFFFF' },
      { id: 'beige-arena', name: 'Beige Arena', hex: '#D6C7B2', upper: '#E7DFD3', secondary: '#CBB9A0', accent: '#78716C', sole: '#FAF7F0', laces: '#FAF7F0' },
      { id: 'negro-grafito', name: 'Negro Grafito', hex: '#27272A', upper: '#27272A', secondary: '#18181B', accent: '#9CA3AF', sole: '#3F3F46', laces: '#18181B' }
    ],
    reviews: [
      { user: 'Andrea G.', city: 'Barranquilla', rating: 5, date: 'Hace 5 días', text: 'Muy suaves para caminar todo el día, valen totalmente la pena.' }
    ]
  },
  {
    id: 'p4',
    name: 'Jordan 1 Retro High Court',
    brand: 'Jordan',
    category: 'Urbanos',
    gender: 'Hombre',
    price: 175000,
    published: true,
    silhouette: 'high-top',
    bestseller: true,
    soldCount: 16,
    lastSoldAt: 7,
    rating: 4.9,
    reviewCount: 39,
    fitStats: { small: 5, trueToSize: 91, large: 4 },
    sizes: [38, 39, 40, 41, 42, 43],
    colors: [
      { id: 'rojo-chicago', name: 'Rojo / Blanco / Negro', hex: '#DC2626', upper: '#FFFFFF', secondary: '#DC2626', accent: '#18181B', sole: '#FFFFFF', laces: '#18181B' },
      { id: 'azul-cielo', name: 'Azul Cielo / Blanco', hex: '#38BDF8', upper: '#FFFFFF', secondary: '#38BDF8', accent: '#18181B', sole: '#FFFFFF', laces: '#FFFFFF' },
      { id: 'negro-humo', name: 'Negro / Gris Humo', hex: '#374151', upper: '#18181B', secondary: '#6B7280', accent: '#FFFFFF', sole: '#FFFFFF', laces: '#18181B' }
    ],
    reviews: [
      { user: 'Mateo P.', city: 'Bucaramanga', rating: 5, date: 'Hace 6 días', text: 'Brutales, se ven increíbles puestos y la caja llegó intacta.' }
    ]
  },
  {
    id: 'p5',
    name: 'Nike Pegasus Air Runner',
    brand: 'Nike',
    category: 'Running',
    gender: 'Hombre',
    price: 130000,
    published: true,
    silhouette: 'runner',
    bestseller: true,
    soldCount: 14,
    lastSoldAt: 6,
    rating: 4.8,
    reviewCount: 31,
    fitStats: { small: 8, trueToSize: 88, large: 4 },
    sizes: [37, 38, 39, 40, 41, 42, 43],
    colors: [
      { id: 'azul-marino', name: 'Blanco / Azul Marino', hex: '#1E3A8A', upper: '#FFFFFF', secondary: '#E5E7EB', accent: '#1E3A8A', sole: '#F8FAFC', laces: '#FFFFFF' },
      { id: 'verde-lima', name: 'Gris / Verde Lima', hex: '#65A30D', upper: '#E5E7EB', secondary: '#9CA3AF', accent: '#65A30D', sole: '#FFFFFF', laces: '#65A30D' },
      { id: 'naranja-fuego', name: 'Negro / Naranja', hex: '#EA580C', upper: '#18181B', secondary: '#27272A', accent: '#EA580C', sole: '#FFFFFF', laces: '#18181B' }
    ],
    reviews: [
      { user: 'David S.', city: 'Pereira', rating: 5, date: 'Hace 9 días', text: 'Livianos para entrenar y trotar, la suela amortigua muy bien.' }
    ]
  },
  {
    id: 'p6',
    name: 'Adidas Gazelle Bold',
    brand: 'Adidas',
    category: 'Clásicos',
    gender: 'Mujer',
    price: 125000,
    published: true,
    silhouette: 'retro-low',
    bestseller: true,
    soldCount: 13,
    lastSoldAt: 5,
    rating: 4.9,
    reviewCount: 28,
    fitStats: { small: 4, trueToSize: 92, large: 4 },
    sizes: [35, 36, 37, 38, 39],
    colors: [
      { id: 'rosa-pastel', name: 'Rosa Pastel / Blanco', hex: '#F472B6', upper: '#F9A8D4', secondary: '#F472B6', accent: '#FFFFFF', sole: '#C68B59', laces: '#FFFFFF' },
      { id: 'celeste', name: 'Azul Celeste', hex: '#60A5FA', upper: '#93C5FD', secondary: '#60A5FA', accent: '#FFFFFF', sole: '#C68B59', laces: '#FFFFFF' },
      { id: 'negro-clasico', name: 'Negro / Blanco', hex: '#18181B', upper: '#18181B', secondary: '#27272A', accent: '#FFFFFF', sole: '#C68B59', laces: '#18181B' }
    ],
    reviews: [
      { user: 'Valentina C.', city: 'Valledupar', rating: 5, date: 'Hace 3 días', text: 'Divinos los rosados, la talla 37 me quedó perfecta guiándome por los cm.' }
    ]
  },
  {
    id: 'p7',
    name: 'Adidas Response Pro',
    brand: 'Adidas',
    category: 'Deportivos',
    gender: 'Unisex',
    price: 110000,
    published: true,
    silhouette: 'runner',
    bestseller: false,
    soldCount: 11,
    lastSoldAt: 4,
    rating: 4.7,
    reviewCount: 22,
    fitStats: { small: 5, trueToSize: 91, large: 4 },
    sizes: [36, 37, 38, 39, 40, 41, 42],
    colors: [
      { id: 'negro-bronce', name: 'Negro / Bronce / Hueso', hex: '#18181B', upper: '#18181B', secondary: '#3F3F46', accent: '#CA8A04', sole: '#FAF7F0', laces: '#18181B' },
      { id: 'blanco-gris', name: 'Blanco / Gris', hex: '#E5E7EB', upper: '#FFFFFF', secondary: '#D1D5DB', accent: '#374151', sole: '#FFFFFF', laces: '#FFFFFF' },
      { id: 'azul-petroleo', name: 'Azul Petróleo', hex: '#0F766E', upper: '#115E59', secondary: '#0F766E', accent: '#FFFFFF', sole: '#F3F4F6', laces: '#FFFFFF' }
    ],
    reviews: [
      { user: 'Felipe T.', city: 'Cúcuta', rating: 5, date: 'Hace 10 días', text: 'Súper cómodos para gimnasio y entran justo en la promo de $110.000.' }
    ]
  },
  {
    id: 'p8',
    name: 'New Balance 550 Vintage',
    brand: 'New Balance',
    category: 'Clásicos',
    gender: 'Unisex',
    price: 140000,
    published: true,
    silhouette: 'air-street',
    bestseller: false,
    soldCount: 9,
    lastSoldAt: 3,
    rating: 4.8,
    reviewCount: 19,
    fitStats: { small: 4, trueToSize: 92, large: 4 },
    sizes: [36, 37, 38, 39, 40, 41, 42],
    colors: [
      { id: 'blanco-verde', name: 'Blanco / Verde', hex: '#15803D', upper: '#FFFFFF', secondary: '#F3F4F6', accent: '#15803D', sole: '#FAF7F0', laces: '#FFFFFF' },
      { id: 'blanco-gris', name: 'Blanco / Gris', hex: '#9CA3AF', upper: '#FFFFFF', secondary: '#E5E7EB', accent: '#6B7280', sole: '#FFFFFF', laces: '#FFFFFF' },
      { id: 'blanco-rojo', name: 'Blanco / Rojo', hex: '#B91C1C', upper: '#FFFFFF', secondary: '#F3F4F6', accent: '#B91C1C', sole: '#FFFFFF', laces: '#FFFFFF' }
    ],
    reviews: [
      { user: 'Juliana O.', city: 'Cartagena', rating: 5, date: 'Hace 2 semanas', text: 'Combinan con todo y son muy resistentes.' }
    ]
  },
  {
    id: 'p9',
    name: 'Converse Chuck 70 Low',
    brand: 'Converse',
    category: 'Clásicos',
    gender: 'Unisex',
    price: 95000,
    published: true,
    silhouette: 'retro-low',
    bestseller: false,
    soldCount: 8,
    lastSoldAt: 2,
    rating: 4.7,
    reviewCount: 25,
    fitStats: { small: 2, trueToSize: 88, large: 10 },
    sizes: [35, 36, 37, 38, 39, 40, 41],
    colors: [
      { id: 'negro-hueso', name: 'Negro / Hueso', hex: '#18181B', upper: '#18181B', secondary: '#27272A', accent: '#FAF7F0', sole: '#FAF7F0', laces: '#FAF7F0' },
      { id: 'hueso-crema', name: 'Hueso Crema', hex: '#F5F0E6', upper: '#F5F0E6', secondary: '#E7DFD3', accent: '#18181B', sole: '#FAF7F0', laces: '#FAF7F0' }
    ],
    reviews: [
      { user: 'Sofía D.', city: 'Armenia', rating: 5, date: 'Hace 12 días', text: 'Clásicos infaltables, muy buen precio.' }
    ]
  },
  {
    id: 'p10',
    name: 'Nike Dunk Low Panda',
    brand: 'Nike',
    category: 'Urbanos',
    gender: 'Unisex',
    price: null,
    published: true,
    silhouette: 'air-street',
    bestseller: false,
    soldCount: 6,
    lastSoldAt: 1,
    rating: 4.8,
    reviewCount: 51,
    fitStats: { small: 5, trueToSize: 90, large: 5 },
    sizes: [36, 37, 38, 39, 40, 41, 42, 43],
    colors: [
      { id: 'panda', name: 'Blanco / Negro', hex: '#18181B', upper: '#FFFFFF', secondary: '#18181B', accent: '#18181B', sole: '#FFFFFF', laces: '#18181B' },
      { id: 'gris-niebla', name: 'Gris Niebla', hex: '#9CA3AF', upper: '#FFFFFF', secondary: '#9CA3AF', accent: '#6B7280', sole: '#FFFFFF', laces: '#FFFFFF' },
      { id: 'verde-oliva', name: 'Verde Oliva', hex: '#4D7C0F', upper: '#FAF7F0', secondary: '#4D7C0F', accent: '#365314', sole: '#FFFFFF', laces: '#FAF7F0' }
    ],
    reviews: [
      { user: 'Cristian H.', city: 'Manizales', rating: 5, date: 'Hace 8 días', text: 'Muy buena calidad y atención rápida por WhatsApp.' }
    ]
  },
  {
    id: 'p11',
    name: 'Puma Suede Classic Lite',
    brand: 'Puma',
    category: 'Clásicos',
    gender: 'Mujer',
    price: 105000,
    published: true,
    silhouette: 'retro-low',
    bestseller: false,
    soldCount: 5,
    lastSoldAt: 1,
    rating: 4.7,
    reviewCount: 14,
    fitStats: { small: 5, trueToSize: 91, large: 4 },
    sizes: [35, 36, 37, 38, 39],
    colors: [
      { id: 'negro-blanco', name: 'Negro / Blanco', hex: '#18181B', upper: '#18181B', secondary: '#27272A', accent: '#FFFFFF', sole: '#FFFFFF', laces: '#18181B' },
      { id: 'rojo-vivo', name: 'Rojo Vivo', hex: '#DC2626', upper: '#DC2626', secondary: '#B91C1C', accent: '#FFFFFF', sole: '#FFFFFF', laces: '#FFFFFF' }
    ],
    reviews: []
  },
  {
    id: 'p12',
    name: 'Reebok Classic Leather',
    brand: 'Reebok',
    category: 'Clásicos',
    gender: 'Hombre',
    price: 118000,
    published: true,
    silhouette: 'runner',
    bestseller: false,
    soldCount: 4,
    lastSoldAt: 1,
    rating: 4.8,
    reviewCount: 11,
    fitStats: { small: 3, trueToSize: 94, large: 3 },
    sizes: [37, 38, 39, 40, 41, 42],
    colors: [
      { id: 'blanco-hueso', name: 'Blanco / Hueso', hex: '#F3F4F6', upper: '#FFFFFF', secondary: '#E5E7EB', accent: '#9CA3AF', sole: '#E7DFD3', laces: '#FFFFFF' },
      { id: 'gris-oscuro', name: 'Gris Oscuro', hex: '#4B5563', upper: '#4B5563', secondary: '#374151', accent: '#FFFFFF', sole: '#F3F4F6', laces: '#4B5563' }
    ],
    reviews: []
  },
  {
    id: 'p13',
    name: 'Adidas Campus 00s',
    brand: 'Adidas',
    category: 'Urbanos',
    gender: 'Unisex',
    price: null,
    published: true,
    silhouette: 'retro-low',
    bestseller: false,
    soldCount: 3,
    lastSoldAt: 1,
    rating: 4.9,
    reviewCount: 16,
    fitStats: { small: 3, trueToSize: 94, large: 3 },
    sizes: [36, 37, 38, 39, 40, 41, 42],
    colors: [
      { id: 'gris-carbon', name: 'Gris Carbón', hex: '#4B5563', upper: '#4B5563', secondary: '#374151', accent: '#F9FAFB', sole: '#F3F4F6', laces: '#F9FAFB' },
      { id: 'negro-blanco', name: 'Negro / Blanco', hex: '#18181B', upper: '#18181B', secondary: '#27272A', accent: '#FFFFFF', sole: '#F3F4F6', laces: '#FFFFFF' },
      { id: 'verde-bosque', name: 'Verde Bosque', hex: '#15803D', upper: '#166534', secondary: '#14532D', accent: '#F9FAFB', sole: '#F3F4F6', laces: '#F9FAFB' }
    ],
    reviews: [
      { user: 'Nicolás B.', city: 'Bogotá', rating: 5, date: 'Hace 3 días', text: 'Pregunté el precio por WhatsApp, me respondieron en minutos y los pedí de una.' }
    ]
  }
];

// Pedidos iniciales de demostración para el Panel Administrador
const INITIAL_ORDERS = [
  {
    id: 'PED-320',
    createdAt: 'Hoy, 12:05 p. m.',
    customerName: 'Andrés Felipe Gómez',
    customerPhone: '573007718822',
    status: 'pending_quote',
    reviewSent: false,
    couponApplied: false,
    quoteReady: false,
    quotedItemsNote: [],
    items: [
      {
        key: 'p1-blanco-negro-40',
        productId: 'p1',
        name: 'Adidas Samba OG Classic',
        brand: 'Adidas',
        price: 135000,
        silhouette: 'retro-low',
        color: INITIAL_PRODUCTS[0].colors[0],
        size: 40,
        qty: 1
      },
      {
        key: 'p13-gris-carbon-40',
        productId: 'p13',
        name: 'Adidas Campus 00s',
        brand: 'Adidas',
        price: null,
        silhouette: 'retro-low',
        color: INITIAL_PRODUCTS.find((p) => p.id === 'p13').colors[0],
        size: 40,
        qty: 1
      }
    ],
    summary: {
      totalPairs: 2,
      unpricedPairs: 1,
      hasUnpriced: true,
      qualifyingPairs: 1,
      subtotal: 135000,
      volumeDiscount: 0,
      reviewDiscount: 0,
      total: 135000
    }
  },
  {
    id: 'PED-318',
    createdAt: 'Hoy, 11:20 a. m.',
    customerName: 'María Fernanda López',
    customerPhone: '573014459920',
    status: 'pending_confirm',
    reviewSent: false,
    couponApplied: false,
    quoteReady: false,
    quotedItemsNote: [],
    items: [
      {
        key: 'p1-blanco-negro-38',
        productId: 'p1',
        name: 'Adidas Samba OG Classic',
        brand: 'Adidas',
        price: 135000,
        silhouette: 'retro-low',
        color: INITIAL_PRODUCTS[0].colors[0],
        size: 38,
        qty: 1
      },
      {
        key: 'p2-blanco-total-41',
        productId: 'p2',
        name: 'Nike Air Force 1 Low Urban',
        brand: 'Nike',
        price: 145000,
        silhouette: 'air-street',
        color: INITIAL_PRODUCTS[1].colors[0],
        size: 41,
        qty: 1
      }
    ],
    summary: {
      totalPairs: 2,
      unpricedPairs: 0,
      hasUnpriced: false,
      qualifyingPairs: 2,
      subtotal: 280000,
      volumeDiscount: 10000,
      reviewDiscount: 0,
      total: 270000
    }
  },
  {
    id: 'PED-315',
    createdAt: 'Ayer, 5:45 p. m.',
    customerName: 'Carlos Mendoza',
    customerPhone: '573158823310',
    status: 'ordered',
    reviewSent: false,
    couponApplied: false,
    quoteReady: false,
    quotedItemsNote: [],
    items: [
      {
        key: 'p3-gris-plata-42',
        productId: 'p3',
        name: 'New Balance 9060 Street',
        brand: 'New Balance',
        price: 165000,
        silhouette: 'chunky-nb',
        color: INITIAL_PRODUCTS[2].colors[0],
        size: 42,
        qty: 1
      }
    ],
    summary: {
      totalPairs: 1,
      unpricedPairs: 0,
      hasUnpriced: false,
      qualifyingPairs: 1,
      subtotal: 165000,
      volumeDiscount: 0,
      reviewDiscount: 0,
      total: 165000
    }
  }
];

// ============================================================================
// COMPONENTES VISUALES DE CALZADO (FOTO REAL O ILUSTRACIÓN SVG)
// ============================================================================
const ProductVisual = ({ silhouette = 'retro-low', color, alt = 'Zapato', className = '' }) => {
  if (color?.image) {
    return (
      <img
        src={color.image}
        alt={alt}
        className={`object-contain rounded-xl ${className}`}
      />
    );
  }

  const upper = color?.upper || '#FFFFFF';
  const secondary = color?.secondary || '#E5E7EB';
  const accent = color?.accent || '#18181B';
  const sole = color?.sole || '#F3F4F6';
  const laces = color?.laces || '#FFFFFF';

  return (
    <svg
      viewBox="0 0 240 160"
      className={className}
      role="img"
      aria-label={alt}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Sombra suave en el suelo */}
      <ellipse cx="122" cy="138" rx="82" ry="8" fill="#000000" opacity="0.08" />

      {silhouette === 'high-top' ? (
        <g>
          {/* Suela */}
          <path d="M40 116 L196 116 C204 116 206 128 194 130 L44 130 C36 130 34 118 40 116 Z" fill={sole} stroke="#D4D4D8" strokeWidth="1.5" />
          <path d="M40 125 L198 125 L195 130 L43 130 Z" fill={accent} />
          {/* Cuerpo bota alta */}
          <path d="M44 116 L46 42 C46 36 56 34 66 36 L98 42 C108 56 122 72 142 78 L184 88 C200 92 204 106 196 116 Z" fill={upper} stroke="#D4D4D8" strokeWidth="1.5" />
          {/* Talón y puntera de contraste */}
          <path d="M44 116 L45 78 L84 78 L80 116 Z" fill={secondary} />
          <path d="M158 83 L186 89 C200 93 203 106 196 116 L158 116 Z" fill={secondary} />
          {/* Tobillo */}
          <path d="M46 42 L95 45 L93 58 L46 55 Z" fill={accent} />
          {/* Detalle lateral swoosh/ala */}
          <path d="M74 96 Q112 104 150 84 Q118 112 74 102 Z" fill={accent} />
          {/* Cordones */}
          <path d="M104 54 L118 58 M112 63 L126 67 M122 72 L136 76" stroke={laces} strokeWidth="3" strokeLinecap="round" />
        </g>
      ) : silhouette === 'chunky-nb' ? (
        <g>
          {/* Suela chunky */}
          <path d="M36 114 C56 106 168 106 204 114 C210 124 202 132 188 132 L46 132 C34 132 30 122 36 114 Z" fill={sole} stroke="#D4D4D8" strokeWidth="1.5" />
          <ellipse cx="76" cy="123" rx="18" ry="5" fill={secondary} opacity="0.6" />
          <ellipse cx="148" cy="123" rx="22" ry="5" fill={secondary} opacity="0.6" />
          {/* Capellada */}
          <path d="M44 114 L52 68 C58 60 72 64 84 68 C94 60 108 54 120 60 L158 80 L194 92 C204 96 206 108 198 114 Z" fill={upper} stroke="#D4D4D8" strokeWidth="1.5" />
          <path d="M52 114 L60 82 L106 86 L96 114 Z" fill={secondary} />
          <path d="M142 86 L194 94 C202 98 202 108 196 114 L148 114 Z" fill={secondary} />
          {/* Letra N */}
          <text x="108" y="102" fill={accent} fontSize="22" fontWeight="900" fontStyle="italic" fontFamily="sans-serif">N</text>
          <path d="M118 65 L132 71 M128 73 L142 79" stroke={laces} strokeWidth="3" strokeLinecap="round" />
        </g>
      ) : silhouette === 'runner' ? (
        <g>
          {/* Suela aerodinámica */}
          <path d="M36 115 C70 112 150 110 206 112 C210 122 200 130 184 130 L44 130 C32 130 30 120 36 115 Z" fill={sole} stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="64" y="119" width="24" height="6" rx="3" fill={accent} opacity="0.85" />
          {/* Cuerpo runner */}
          <path d="M42 115 L54 74 C60 66 72 72 86 74 C98 62 114 58 128 65 L168 86 L200 98 C206 102 206 110 198 113 Z" fill={upper} stroke="#D4D4D8" strokeWidth="1.5" />
          {/* Franja aerodinámica */}
          <path d="M78 96 Q124 84 166 96 Q124 102 78 103 Z" fill={accent} />
          <path d="M44 115 L52 84 L74 88 L68 115 Z" fill={secondary} opacity="0.7" />
        </g>
      ) : silhouette === 'air-street' ? (
        <g>
          {/* Suela gruesa plana */}
          <path d="M40 114 L198 114 C205 114 205 129 194 130 L44 130 C36 130 35 116 40 114 Z" fill={sole} stroke="#D4D4D8" strokeWidth="1.5" />
          {/* Capellada */}
          <path d="M44 114 L48 68 C54 62 68 68 84 72 C96 62 108 56 122 64 L158 84 L190 92 C202 95 204 106 198 114 Z" fill={upper} stroke="#D4D4D8" strokeWidth="1.5" />
          <path d="M46 114 L48 76 L82 80 L76 114 Z" fill={secondary} opacity="0.85" />
          <path d="M158 85 L190 92 C201 95 203 106 198 114 L158 114 Z" fill={secondary} opacity="0.85" />
          <path d="M84 96 Q116 105 154 84 Q120 113 82 102 Z" fill={accent} />
          <path d="M116 67 L130 72 M126 75 L140 80" stroke={laces} strokeWidth="3" strokeLinecap="round" />
        </g>
      ) : (
        /* retro-low (Samba / Gazelle / Campus / Converse) */
        <g>
          {/* Suela caramelo o clásica */}
          <path d="M40 117 L198 117 C204 117 204 129 194 130 L44 130 C36 130 35 119 40 117 Z" fill={sole} stroke="#D4D4D8" strokeWidth="1.2" />
          {/* Cuerpo perfil bajo */}
          <path d="M44 117 L50 76 C56 70 72 78 88 80 C100 68 112 64 124 72 L162 88 L192 96 C202 99 204 110 198 117 Z" fill={upper} stroke="#D4D4D8" strokeWidth="1.5" />
          {/* T-toe gamuza */}
          <path d="M164 89 L192 96 C201 99 203 110 198 117 L164 117 Z" fill={secondary} />
          {/* Talón */}
          <path d="M48 78 L62 80 L56 96 L46 94 Z" fill={accent} />
          {/* 3 franjas retro */}
          <path d="M98 112 L106 86 M110 112 L118 88 M122 112 L130 90" stroke={accent} strokeWidth="5.5" strokeLinecap="round" />
          <path d="M122 76 L136 81 M132 83 L146 88" stroke={laces} strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};

// ============================================================================
// TARJETA DE PRODUCTO LIMPIA (ESTILO NIKE / JD SPORTS)
// ============================================================================
const ProductCard = ({ product, onOpenDetail }) => {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const currentColor = product.colors[selectedColorIdx] || product.colors[0];
  const soldCount = product.soldCount || 0;
  const hasPrice = product.price !== null && Number(product.price) > 0;

  return (
    <article
      className="group flex flex-col bg-white rounded-2xl transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
      onClick={() => onOpenDetail(product, selectedColorIdx)}
    >
      {/* Contenedor de imagen limpio estilo Nike / JD Sports */}
      <div className="relative aspect-square w-full bg-[#F5F5F7] rounded-2xl overflow-hidden flex items-center justify-center p-4 sm:p-5">
        <ProductVisual
          silhouette={product.silhouette}
          color={currentColor}
          alt={`${product.name} - ${currentColor?.name || ''}`}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      {/* Información estrictamente esencial: Nombre, Precio o Consultar precio, Veces comprado y Colores */}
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

        {/* Puntos de colores disponibles (interactivos directo en la tarjeta) */}
        <div
          className="mt-2.5 flex items-center gap-1.5 flex-wrap"
          onClick={(e) => e.stopPropagation()}
        >
          {product.colors.slice(0, 5).map((col, idx) => (
            <button
              key={col.id || idx}
              type="button"
              title={col.name}
              onClick={() => setSelectedColorIdx(idx)}
              className={`w-5 h-5 rounded-full border transition-all flex items-center justify-center ${
                selectedColorIdx === idx
                  ? 'ring-2 ring-offset-1 ring-neutral-900 border-neutral-400 scale-105'
                  : 'border-neutral-300 hover:scale-105'
              }`}
              style={{ backgroundColor: col.hex }}
              aria-label={`Color ${col.name}`}
            />
          ))}
          <span className="text-[11px] text-neutral-400 ml-1">
            {product.colors.length} {product.colors.length === 1 ? 'color' : 'colores'}
          </span>
        </div>
      </div>
    </article>
  );
};

// ============================================================================
// PANEL DE FILTROS REUTILIZABLE (BARRA LATERAL PC + BOTTOM SHEET MÓVIL)
// ============================================================================
const FilterContent = ({
  selectedSizes,
  toggleSize,
  selectedColorFilter,
  setSelectedColorFilter,
  selectedGender,
  setSelectedGender,
  selectedCategory,
  setSelectedCategory,
  maxPrice,
  setMaxPrice,
  onlyPromoEligible,
  setOnlyPromoEligible,
  includeQuoteProducts,
  setIncludeQuoteProducts,
  onClearAll,
  activeFilterCount
}) => {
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

      {/* Filtro rápido: Promo $110.000+ y Consultar precio */}
      <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 space-y-3">
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyPromoEligible}
            onChange={(e) => setOnlyPromoEligible(e.target.checked)}
            className="mt-0.5 accent-emerald-600 w-4 h-4 rounded"
          />
          <div>
            <span className="block text-xs font-bold text-emerald-950">
              Solo pares desde $110.000
            </span>
            <span className="block text-[11px] text-emerald-800/80 mt-0.5">
              Aplican para descuento por compra múltiple (-$10k, -$20k...)
            </span>
          </div>
        </label>

        <label className="flex items-start gap-2.5 cursor-pointer pt-2.5 border-t border-emerald-200/70">
          <input
            type="checkbox"
            checked={includeQuoteProducts}
            onChange={(e) => setIncludeQuoteProducts(e.target.checked)}
            className="mt-0.5 accent-neutral-900 w-4 h-4 rounded"
          />
          <div>
            <span className="block text-xs font-bold text-neutral-900">
              Incluir pares &quot;Consultar precio&quot;
            </span>
            <span className="block text-[11px] text-neutral-600 mt-0.5">
              Modelos cuyo valor confirmamos por WhatsApp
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

      {/* Categoría / Estilo */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2.5">
          Estilo
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {['Todas', 'Urbanos', 'Clásicos', 'Deportivos', 'Running'].map((cat) => (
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

      {/* Tallas CO en cuadrícula */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2.5">
          Talla (CO)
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

      {/* Precio máximo */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            Precio máximo
          </h3>
          <span className="text-xs font-bold text-neutral-950">{formatCOP(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={90000}
          max={200000}
          step={5000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-neutral-950 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-neutral-400 mt-1">
          <span>$ 90.000</span>
          <span>$ 200.000</span>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MODAL INTERACTIVO DE GUÍA DE TALLAS (TABLA REAL CABALLERO / DAMA)
// ============================================================================
const SizeGuideModal = ({
  isOpen,
  onClose,
  initialGender = 'caballero',
  availableSizes = null,
  selectedSize = null,
  onSelectSize = null
}) => {
  const [tab, setTab] = useState(initialGender === 'Mujer' ? 'dama' : 'caballero');
  const [unit, setUnit] = useState('CM'); // 'CM' | 'IN'
  const [highlightSystem, setHighlightSystem] = useState('CO'); // 'CO' | 'US' | 'EUR'
  const [footInput, setFootInput] = useState('');
  const [showHowToMeasure, setShowHowToMeasure] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTab(initialGender === 'Mujer' ? 'dama' : 'caballero');
    }
  }, [isOpen, initialGender]);

  const rows = SIZE_TABLES[tab] || SIZE_TABLES.caballero;

  const recommendedRow = useMemo(() => {
    const val = parseFloat(String(footInput).replace(',', '.'));
    if (Number.isNaN(val) || val <= 0) return null;
    const cmVal = unit === 'IN' ? val * 2.54 : val;
    if (cmVal < 20 || cmVal > 31) return null;
    // Busca la talla más cercana igual o ligeramente superior para no quedar apretado
    const exactOrNext = rows.find((r) => r.cm >= cmVal - 0.15);
    return exactOrNext || rows[rows.length - 1];
  }, [footInput, unit, rows]);

  if (!isOpen) return null;

  const formatLength = (cm) => {
    if (unit === 'IN') return (cm / 2.54).toFixed(1) + '"';
    return String(cm).replace('.', ',') + ' cm';
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-xl max-h-[92vh] rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Ruler className="w-5 h-5 text-neutral-900" />
            <h2 className="text-base sm:text-lg font-extrabold text-neutral-950">
              Guía de tallas oficial
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-neutral-100 hover:bg-neutral-200 transition-colors"
            aria-label="Cerrar guía de tallas"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Contenido scrollable */}
        <div className="overflow-y-auto p-5 space-y-4">
          {/* Pestañas Caballero / Dama */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-[#F5F5F7] rounded-2xl">
            <button
              type="button"
              onClick={() => setTab('caballero')}
              className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                tab === 'caballero'
                  ? 'bg-neutral-950 text-white shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              Tallas para Caballero
            </button>
            <button
              type="button"
              onClick={() => setTab('dama')}
              className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                tab === 'dama'
                  ? 'bg-neutral-950 text-white shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              Tallas para Dama
            </button>
          </div>

          {/* Controles estilo Temu: Sistema resaltado + Unidad CM/IN */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-neutral-500 font-medium">Resaltar:</span>
              {['CO', 'US', 'EUR'].map((sys) => (
                <button
                  key={sys}
                  type="button"
                  onClick={() => setHighlightSystem(sys)}
                  className={`px-2.5 py-1 rounded-full font-bold border transition-colors ${
                    highlightSystem === sys
                      ? 'bg-neutral-950 text-white border-neutral-950'
                      : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                  }`}
                >
                  {sys}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 bg-[#F5F5F7] p-0.5 rounded-full">
              {['CM', 'IN'].map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnit(u)}
                  className={`px-3 py-1 rounded-full font-bold transition-colors ${
                    unit === u ? 'bg-white text-neutral-950 shadow-sm' : 'text-neutral-500'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          {/* Calculadora rápida por largo del pie */}
          <div className="p-3.5 rounded-2xl bg-[#F5F5F7] space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="text-xs font-bold text-neutral-800">
                ¿Sabes cuánto mide tu pie? ({unit})
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.5"
                  placeholder={unit === 'CM' ? 'Ej: 26.5' : 'Ej: 10.4'}
                  value={footInput}
                  onChange={(e) => setFootInput(e.target.value)}
                  className="w-28 bg-white border border-neutral-200 rounded-xl px-3 py-1.5 text-xs font-bold outline-none focus:border-neutral-950"
                />
                {footInput && (
                  <button
                    type="button"
                    onClick={() => setFootInput('')}
                    className="text-[11px] font-semibold text-neutral-500 hover:text-neutral-900"
                  >
                    Borrar
                  </button>
                )}
              </div>
            </div>
            {recommendedRow && (
              <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl font-medium">
                Talla sugerida: <strong>CO {recommendedRow.co}</strong> (EUR {recommendedRow.eur} · US {recommendedRow.us})
              </p>
            )}
          </div>

          {/* Tabla de equivalencias */}
          <div className="border border-neutral-200 rounded-2xl overflow-hidden">
            <table className="w-full text-center text-xs sm:text-sm">
              <thead className="bg-[#F5F5F7] text-neutral-600 font-bold text-[11px] uppercase">
                <tr>
                  <th className={`py-3 px-2 ${highlightSystem === 'CO' ? 'text-neutral-950 bg-neutral-200/70' : ''}`}>
                    CO 🇨🇴
                  </th>
                  <th className={`py-3 px-2 ${highlightSystem === 'US' ? 'text-neutral-950 bg-neutral-200/70' : ''}`}>
                    US 🇺🇸
                  </th>
                  <th className={`py-3 px-2 ${highlightSystem === 'EUR' ? 'text-neutral-950 bg-neutral-200/70' : ''}`}>
                    EUR 🇪🇺
                  </th>
                  <th className="py-3 px-2">{unit}</th>
                  {onSelectSize && <th className="py-3 px-2">Acción</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {rows.map((row) => {
                  const isRecommended = recommendedRow && recommendedRow.co === row.co;
                  const isSelected = selectedSize === row.selectValue;
                  const isAvailable =
                    !availableSizes || availableSizes.includes(row.selectValue);

                  return (
                    <tr
                      key={row.co}
                      className={`transition-colors ${
                        isRecommended
                          ? 'bg-emerald-50/90'
                          : isSelected
                          ? 'bg-neutral-100'
                          : 'hover:bg-neutral-50'
                      }`}
                    >
                      <td className={`py-3 px-2 font-black ${highlightSystem === 'CO' ? 'text-neutral-950' : 'text-neutral-700'}`}>
                        {row.co}
                      </td>
                      <td className={`py-3 px-2 font-semibold ${highlightSystem === 'US' ? 'text-neutral-950 font-black' : 'text-neutral-600'}`}>
                        {row.us}
                      </td>
                      <td className={`py-3 px-2 font-semibold ${highlightSystem === 'EUR' ? 'text-neutral-950 font-black' : 'text-neutral-600'}`}>
                        {row.eur}
                      </td>
                      <td className="py-3 px-2 font-bold text-neutral-900">
                        {formatLength(row.cm)}
                      </td>
                      {onSelectSize && (
                        <td className="py-2 px-2">
                          <button
                            type="button"
                            disabled={!isAvailable}
                            onClick={() => {
                              onSelectSize(row.selectValue);
                              onClose();
                            }}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                              !isAvailable
                                ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                                : isSelected
                                ? 'bg-emerald-600 text-white'
                                : 'bg-neutral-950 hover:bg-neutral-800 text-white'
                            }`}
                          >
                            {!isAvailable ? 'Agotada' : isSelected ? 'Elegida' : 'Elegir'}
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Nota aclaratoria importante sobre etiqueta EUR vs CO */}
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200/80 text-[11px] text-amber-950 leading-relaxed flex items-start gap-2">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            <span>
              <strong>Importante:</strong> En Colombia manejamos la columna <strong>CO</strong>. En la lengüeta interna del zapato normalmente verás impresa la equivalencia <strong>EUR</strong> (por ejemplo, un 39 CO en caballero marca 42 EUR).
            </span>
          </div>

          {/* Desplegable: ¿Cómo medir tu pie? */}
          <div className="border border-neutral-200 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowHowToMeasure((v) => !v)}
              className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-neutral-900 bg-neutral-50 hover:bg-neutral-100 transition-colors"
            >
              <span>¿Cómo medir tu pie correctamente en casa?</span>
              <ChevronRight
                className={`w-4 h-4 transition-transform ${showHowToMeasure ? 'rotate-90' : ''}`}
              />
            </button>
            {showHowToMeasure && (
              <div className="p-4 text-xs text-neutral-600 space-y-3 bg-white">
                <svg viewBox="0 0 320 90" className="w-full h-24 bg-[#F5F5F7] rounded-xl p-2">
                  <line x1="40" y1="15" x2="40" y2="75" stroke="#18181B" strokeWidth="3" />
                  <path
                    d="M44 65 C60 66 150 67 230 62 C255 60 264 46 250 38 C236 30 185 38 145 36 C110 34 80 26 54 34 C44 38 42 54 44 65 Z"
                    fill="#D4D4D8"
                    stroke="#52525B"
                    strokeWidth="2"
                  />
                  <line x1="44" y1="78" x2="256" y2="78" stroke="#16A34A" strokeWidth="2" strokeDasharray="4 3" />
                  <text x="150" y="74" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803D">
                    Mide del talón a la punta del dedo más largo (CM)
                  </text>
                </svg>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>Apoya una hoja de papel en el piso pegada a la pared.</li>
                  <li>Párate con el talón tocando la pared y marca hasta dónde llega tu dedo más largo.</li>
                  <li>Mide la distancia en centímetros con una regla y búscala en la tabla de arriba.</li>
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PANEL ADMINISTRADOR (PEDIDOS WHATSAPP + IMPORTADOR IA + MÉTRICAS)
// ============================================================================
const ORDER_STATUS_META = {
  pending_quote: {
    label: 'Por cotizar',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300'
  },
  pending_confirm: {
    label: 'Por confirmar',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-200'
  },
  confirmed: {
    label: 'Confirmado (Encargar)',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200'
  },
  ordered: {
    label: 'Encargado / Entrega',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200'
  },
  paid: {
    label: 'Cobrado ✓',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200'
  },
  cancelled: {
    label: 'Cancelado',
    badgeClass: 'bg-neutral-200 text-neutral-600 border-neutral-300'
  }
};

const AdminPanel = ({
  products,
  setProducts,
  orders,
  onUpdateOrderStatus,
  onUpdateOrderCustomerName,
  onAssignOrderItemPrice,
  onMarkReviewSent,
  recordedSalesCount,
  recordedSalesRevenue,
  storeWhatsApp,
  onUpdateStoreWhatsApp,
  onBackToStore,
  showToast
}) => {
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'catalog' | 'metrics'
  const [waNumberInput, setWaNumberInput] = useState(storeWhatsApp);

  useEffect(() => {
    setWaNumberInput(storeWhatsApp);
  }, [storeWhatsApp]);

  const [catalogFilter, setCatalogFilter] = useState('drafts'); // 'drafts' | 'published' | 'all'
  const [orderFilter, setOrderFilter] = useState('all');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [editingOrderNameId, setEditingOrderNameId] = useState(null);
  const [editingOrderNameValue, setEditingOrderNameValue] = useState('');
  const [quoteInputs, setQuoteInputs] = useState({});
  const [quoteSyncCatalog, setQuoteSyncCatalog] = useState({});
  const [quotePreviewOrder, setQuotePreviewOrder] = useState(null);
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [showApiConfig, setShowApiConfig] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [movingVariant, setMovingVariant] = useState(null); // { productId, colorId }
  const fileInputRef = useRef(null);

  const draftProducts = useMemo(() => products.filter((p) => !p.published), [products]);
  const publishedProducts = useMemo(() => products.filter((p) => p.published), [products]);
  const pendingQuoteCount = useMemo(
    () => orders.filter((o) => o.status === 'pending_quote').length,
    [orders]
  );
  const pendingOrdersCount = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status === 'pending_quote' ||
          o.status === 'pending_confirm' ||
          o.status === 'confirmed' ||
          o.status === 'ordered'
      ).length,
    [orders]
  );
  const paidPairsCount = useMemo(
    () =>
      orders
        .filter((o) => o.status === 'paid')
        .reduce((acc, o) => acc + (o.summary?.totalPairs || 0), 0),
    [orders]
  );
  const reviewSentCount = useMemo(
    () => orders.filter((o) => o.reviewSent).length,
    [orders]
  );
  const topRankingProducts = useMemo(
    () =>
      [...products]
        .filter((p) => p.published)
        .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
        .slice(0, 6),
    [products]
  );

  const visibleCatalogProducts = useMemo(() => {
    if (catalogFilter === 'drafts') return draftProducts;
    if (catalogFilter === 'published') return publishedProducts;
    return products;
  }, [catalogFilter, draftProducts, publishedProducts, products]);

  const filteredOrders = useMemo(() => {
    const q = normalizeSearchText(orderSearchQuery);
    return orders.filter((order) => {
      if (orderFilter !== 'all' && order.status !== orderFilter) return false;
      if (q) {
        const haystack = normalizeSearchText(
          `${order.id} ${order.customerName} ${order.items.map((i) => `${i.name} ${i.brand}`).join(' ')}`
        );
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [orders, orderFilter, orderSearchQuery]);

  // --- Procesamiento masivo de fotos con IA + Agrupación automática de variantes ---
  const handleFilesSelected = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      showToast('Selecciona una o más imágenes válidas (JPG, PNG, WebP)');
      return;
    }

    setIsAnalyzing(true);
    let createdCount = 0;
    let groupedCount = 0;

    try {
      const analyzedResults = [];
      for (let i = 0; i < files.length; i++) {
        setUploadProgressText(`Analizando foto ${i + 1} de ${files.length} con IA...`);
        const processed = await processImageFile(files[i]);
        const ai = await analyzeShoeImageWithAI(files[i], processed, geminiApiKey);
        analyzedResults.push({
          ...ai,
          image: processed.dataUrl
        });
      }

      setProducts((prev) => {
        const next = [...prev];
        analyzedResults.forEach((res) => {
          const fullName = `${res.brand} ${res.model}`.trim();
          const normKey = normalizeSearchText(fullName);
          const existingIdx = next.findIndex(
            (p) => normalizeSearchText(p.name) === normKey
          );

          const newColorVariant = {
            id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: res.colorName,
            hex: res.hex,
            image: res.image,
            upper: res.hex,
            secondary: '#E5E7EB',
            accent: '#18181B',
            sole: '#FFFFFF',
            laces: '#FFFFFF'
          };

          if (existingIdx >= 0) {
            const target = next[existingIdx];
            next[existingIdx] = {
              ...target,
              colors: [...target.colors, newColorVariant]
            };
            groupedCount++;
          } else {
            next.unshift({
              id: `p-ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: fullName,
              brand: res.brand,
              category: res.category,
              gender: res.gender,
              price: null,
              published: false,
              aiGenerated: true,
              aiSource: res.source,
              silhouette: 'retro-low',
              bestseller: false,
              soldCount: 0,
              rating: 5.0,
              reviewCount: 0,
              fitStats: { small: 0, trueToSize: 100, large: 0 },
              sizes: [36, 37, 38, 39, 40, 41, 42],
              colors: [newColorVariant],
              reviews: []
            });
            createdCount++;
          }
        });
        return next;
      });

      setCatalogFilter('drafts');
      showToast(
        `IA lista: ${createdCount} modelo(s) nuevo(s) en borradores y ${groupedCount} color(es) agrupado(s)`
      );
    } catch {
      showToast('Ocurrió un error procesando una de las imágenes');
    } finally {
      setIsAnalyzing(false);
      setUploadProgressText('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Ejemplo rápido sin subir archivos físicos
  const handleRunDemoImport = () => {
    const demoId = `p-demo-${Date.now()}`;
    setProducts((prev) => [
      {
        id: demoId,
        name: 'Adidas Spezial Handball',
        brand: 'Adidas',
        category: 'Clásicos',
        gender: 'Unisex',
        price: null,
        published: false,
        aiGenerated: true,
        aiSource: 'Demo IA',
        silhouette: 'retro-low',
        bestseller: false,
        soldCount: 0,
        rating: 5.0,
        reviewCount: 0,
        fitStats: { small: 0, trueToSize: 100, large: 0 },
        sizes: [36, 37, 38, 39, 40, 41],
        colors: [
          {
            id: `c1-${Date.now()}`,
            name: 'Azul Cielo / Caramelo',
            hex: '#38BDF8',
            upper: '#7DD3FC',
            secondary: '#38BDF8',
            accent: '#FFFFFF',
            sole: '#B47B46',
            laces: '#FFFFFF'
          },
          {
            id: `c2-${Date.now()}`,
            name: 'Beige / Rosa',
            hex: '#F472B6',
            upper: '#E7DFD3',
            secondary: '#D6C7B2',
            accent: '#F472B6',
            sole: '#B47B46',
            laces: '#FAF7F0'
          }
        ],
        reviews: []
      },
      ...prev
    ]);
    setCatalogFilter('drafts');
    showToast('Ejemplo IA creado en Borradores (2 colores agrupados automáticamente)');
  };

  // --- Operaciones de edición de productos en el Admin ---
  const updateProductField = (productId, field, value) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, [field]: value } : p))
    );
  };

  const applySizeTemplate = (productId, templateSizes) => {
    updateProductField(productId, 'sizes', templateSizes);
  };

  const toggleProductSize = (productId, sz) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const exists = p.sizes.includes(sz);
        const nextSizes = exists
          ? p.sizes.filter((s) => s !== sz)
          : [...p.sizes, sz].sort((a, b) => a - b);
        return { ...p, sizes: nextSizes };
      })
    );
  };

  const publishProductWithPrice = (product) => {
    const numericPrice = Number(product.price);
    if (!numericPrice || numericPrice <= 0) {
      showToast('Ingresa un precio válido o usa "Publicar como Consultar precio"');
      return;
    }
    if (!product.sizes || product.sizes.length === 0) {
      showToast('Selecciona al menos una talla disponible antes de publicar');
      return;
    }
    setProducts((prev) =>
      prev.map((p) =>
        p.id === product.id ? { ...p, price: numericPrice, published: true } : p
      )
    );
    showToast(`"${product.name}" publicado en tienda por ${formatCOP(numericPrice)}`);
  };

  const publishProductAsQuote = (product) => {
    if (!product.sizes || product.sizes.length === 0) {
      showToast('Selecciona al menos una talla disponible antes de publicar');
      return;
    }
    setProducts((prev) =>
      prev.map((p) =>
        p.id === product.id ? { ...p, price: null, published: true } : p
      )
    );
    showToast(`"${product.name}" publicado como "Consultar precio"`);
  };

  const unpublishProduct = (product) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, published: false } : p))
    );
    showToast(`"${product.name}" ocultado (pasó a Borradores)`);
  };

  const deleteProduct = (productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast('Producto eliminado del catálogo');
  };

  const moveVariantToProduct = (sourceProductId, colorId, targetProductId) => {
    if (!targetProductId || sourceProductId === targetProductId) {
      setMovingVariant(null);
      return;
    }
    setProducts((prev) => {
      const source = prev.find((p) => p.id === sourceProductId);
      const colorObj = source?.colors.find((c) => c.id === colorId);
      if (!source || !colorObj) return prev;

      return prev
        .map((p) => {
          if (p.id === sourceProductId) {
            return { ...p, colors: p.colors.filter((c) => c.id !== colorId) };
          }
          if (p.id === targetProductId) {
            return { ...p, colors: [...p.colors, colorObj] };
          }
          return p;
        })
        .filter((p) => p.colors.length > 0);
    });
    setMovingVariant(null);
    showToast('Variante de color movida y agrupada correctamente');
  };

  const buildQuoteWhatsAppMessage = (order) => {
    const quotedList =
      order.quotedItemsNote && order.quotedItemsNote.length > 0
        ? order.quotedItemsNote
            .map((q) => `*${q.name}* (${formatCOP(q.price)})`)
            .join(', ')
        : order.items.map((it) => `*${it.name}* (${formatCOP(it.price)})`).join(', ');

    const lines = [
      `Hola ${order.customerName} 👋, ya confirmamos el valor de ${quotedList} para tu pedido *#${order.id}*.`,
      ''
    ];
    if (order.summary.volumeDiscount > 0) {
      lines.push(
        `Con el descuento por compra múltiple (*-${formatCOP(order.summary.volumeDiscount)}*), tu total definitivo queda en *${formatCOP(order.summary.total)}*.`
      );
    } else {
      lines.push(`Tu total definitivo queda en *${formatCOP(order.summary.total)}*.`);
    }
    lines.push('');
    lines.push('¿Confirmas que los encarguemos? 👟');
    return lines.join('\n');
  };

  const buildReviewWhatsAppMessage = (order) => {
    return `Hola ${order.customerName} 🙌 ¡Gracias por tu compra #${order.id} en ${STORE_BRAND_NAME}! Cuéntanos qué tal te quedaron tus zapatos respondiendo con una breve reseña y recibe automáticamente un *2% de descuento* (código *${REVIEW_COUPON_CODE}*) en tu próxima compra 👟✨\n\nTambién te invitamos a seguirnos en Instagram (${STORE_INSTAGRAM_HANDLE}) para ver nuevos ingresos y entregas reales.`;
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-neutral-900 pb-16">
      {/* Encabezado oscuro del Panel Admin */}
      <header className="bg-neutral-950 text-white sticky top-0 z-30 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-extrabold truncate">
                Panel Administrador · {STORE_BRAND_NAME}
              </h1>
              <p className="text-[11px] text-neutral-400 hidden sm:block">
                Gestión gratuita de catálogo con IA y control de pedidos WhatsApp
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-neutral-950 hover:bg-neutral-200 text-xs font-bold transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Ver tienda pública
          </button>
        </div>

        {/* Navegación por pestañas */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-2 overflow-x-auto">
          {[
            {
              id: 'catalog',
              label: 'Catálogo e Importador IA',
              icon: Wand2,
              badge: draftProducts.length > 0 ? draftProducts.length : null
            },
            {
              id: 'orders',
              label: 'Pedidos WhatsApp',
              icon: Package,
              badge: pendingOrdersCount > 0 ? pendingOrdersCount : null
            },
            {
              id: 'metrics',
              label: 'Ventas y Resumen',
              icon: BarChart3,
              badge: null
            }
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
        {/* PESTAÑA 1: CATÁLOGO E IMPORTADOR MASIVO CON IA                   */}
        {/* ================================================================ */}
        {activeTab === 'catalog' && (
          <div className="space-y-6">
            {/* Zona de carga masiva de fotos con IA */}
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
                    Importador IA ($0 con Gemini Flash)
                  </div>
                  <h2 className="text-lg font-extrabold text-neutral-950">
                    Sube tus fotos de WhatsApp y deja que la IA arme el catálogo
                  </h2>
                  <p className="text-xs text-neutral-500 max-w-2xl">
                    Identifica marca, modelo y color, agrupa automáticamente fotos del mismo zapato como variantes de color y guarda todo en <strong>Borradores</strong> hasta que tú decidas publicar con precio o como <strong>&quot;Consultar precio&quot;</strong>.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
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
                    className="px-4 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    {isAnalyzing ? 'Analizando...' : 'Subir fotos de zapatos'}
                  </button>
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={handleRunDemoImport}
                    className="px-3.5 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    Probar ejemplo rápido
                  </button>
                </div>
              </div>

              {isAnalyzing && (
                <div className="mt-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>{uploadProgressText || 'Procesando imágenes...'}</span>
                </div>
              )}

              {/* Configuración opcional de API Key gratuita de Google AI Studio */}
              <div className="mt-4 pt-3 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setShowApiConfig((v) => !v)}
                  className="text-[11px] font-semibold text-neutral-500 hover:text-neutral-900 underline"
                >
                  {showApiConfig
                    ? 'Ocultar configuración de Gemini API Key'
                    : 'Opcional: conectar tu API Key gratuita de Google AI Studio (Gemini Flash)'}
                </button>
                {showApiConfig && (
                  <div className="mt-2 flex flex-col sm:flex-row gap-2 max-w-xl">
                    <input
                      type="password"
                      placeholder="Pega tu Gemini API Key (se usa solo en esta sesión)"
                      value={geminiApiKey}
                      onChange={(e) => setGeminiApiKey(e.target.value)}
                      className="flex-1 bg-[#F5F5F7] rounded-xl px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-neutral-900"
                    />
                    <span className="text-[11px] text-neutral-500 self-center">
                      {geminiApiKey ? '✓ Conectada' : 'Sin clave usa análisis local'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Filtros de Borradores vs Publicados */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {[
                  { id: 'drafts', label: `Borradores (${draftProducts.length})` },
                  { id: 'published', label: `Publicados en tienda (${publishedProducts.length})` },
                  { id: 'all', label: `Todos (${products.length})` }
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

              <p className="text-xs text-neutral-500 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5" />
                Puedes publicar con precio fijo o como &quot;Consultar precio&quot;.
              </p>
            </div>

            {/* Lista de productos del catálogo */}
            {visibleCatalogProducts.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-neutral-200/80 space-y-2">
                <Package className="w-8 h-8 text-neutral-300 mx-auto" />
                <p className="text-sm font-bold text-neutral-900">
                  No hay productos en esta vista
                </p>
                <p className="text-xs text-neutral-500">
                  Sube fotos arriba o toca &quot;Probar ejemplo rápido&quot; para generar un borrador con IA.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {visibleCatalogProducts.map((prod) => {
                  const hasValidPrice = prod.price !== null && Number(prod.price) > 0;
                  const isVisiblePublic = Boolean(prod.published);

                  return (
                    <div
                      key={prod.id}
                      className={`bg-white rounded-3xl p-4 sm:p-5 border transition-all shadow-sm ${
                        isVisiblePublic
                          ? 'border-neutral-200/80'
                          : 'border-amber-300/90 ring-1 ring-amber-200/60'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row gap-5">
                        {/* Vista previa + variantes de color agrupadas */}
                        <div className="lg:w-72 shrink-0 space-y-3">
                          <div className="aspect-[4/3] bg-[#F5F5F7] rounded-2xl p-4 flex items-center justify-center relative overflow-hidden">
                            <ProductVisual
                              silhouette={prod.silhouette}
                              color={prod.colors[0]}
                              alt={prod.name}
                              className="w-full h-full"
                            />
                            <span
                              className={`absolute top-2.5 left-2.5 text-[10px] font-bold px-2.5 py-1 rounded-full ${
                                isVisiblePublic && hasValidPrice
                                  ? 'bg-emerald-600 text-white'
                                  : isVisiblePublic && !hasValidPrice
                                  ? 'bg-amber-500 text-white'
                                  : 'bg-amber-100 text-amber-900 border border-amber-300'
                              }`}
                            >
                              {isVisiblePublic
                                ? hasValidPrice
                                  ? 'Publicado en tienda'
                                  : 'Publicado · Consultar precio'
                                : 'Borrador (Oculto)'}
                            </span>
                            {prod.aiGenerated && (
                              <span className="absolute bottom-2.5 right-2.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-950/80 text-white">
                                ✨ {prod.aiSource || 'IA'}
                              </span>
                            )}
                          </div>

                          {/* Variantes de color + botón para reagrupar */}
                          <div>
                            <p className="text-[11px] font-bold text-neutral-500 uppercase mb-1.5">
                              Variantes de color ({prod.colors.length})
                            </p>
                            <div className="space-y-1.5">
                              {prod.colors.map((c) => {
                                const isMoving =
                                  movingVariant?.productId === prod.id &&
                                  movingVariant?.colorId === c.id;
                                return (
                                  <div
                                    key={c.id}
                                    className="flex items-center gap-2 bg-[#F5F5F7] rounded-xl px-2.5 py-1.5 text-xs"
                                  >
                                    <span
                                      className="w-4 h-4 rounded-full border border-neutral-300 shrink-0"
                                      style={{ backgroundColor: c.hex }}
                                    />
                                    <span className="font-semibold text-neutral-800 truncate flex-1">
                                      {c.name}
                                    </span>
                                    {products.length > 1 && (
                                      <button
                                        type="button"
                                        title="Mover color a otro zapato"
                                        onClick={() =>
                                          setMovingVariant(
                                            isMoving ? null : { productId: prod.id, colorId: c.id }
                                          )
                                        }
                                        className="p-1 rounded-lg hover:bg-neutral-200 text-neutral-500"
                                      >
                                        <ArrowLeftRight className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            {movingVariant?.productId === prod.id && (
                              <div className="mt-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5">
                                <p className="text-[11px] font-bold text-amber-950">
                                  Mover variante a otro modelo:
                                </p>
                                <select
                                  defaultValue=""
                                  onChange={(e) =>
                                    moveVariantToProduct(
                                      prod.id,
                                      movingVariant.colorId,
                                      e.target.value
                                    )
                                  }
                                  className="w-full bg-white border border-amber-300 rounded-lg px-2 py-1 text-xs font-semibold"
                                >
                                  <option value="">Selecciona destino...</option>
                                  {products
                                    .filter((other) => other.id !== prod.id)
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

                        {/* Formulario editable de campos del zapato */}
                        <div className="flex-1 flex flex-col justify-between gap-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">
                                Nombre del zapato
                              </label>
                              <input
                                type="text"
                                value={prod.name}
                                onChange={(e) =>
                                  updateProductField(prod.id, 'name', e.target.value)
                                }
                                className="w-full bg-[#F5F5F7] focus:bg-white focus:ring-2 focus:ring-neutral-900 rounded-xl px-3 py-2 text-sm font-semibold outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-bold uppercase mb-1 flex items-center justify-between">
                                <span className={hasValidPrice ? 'text-neutral-500' : 'text-amber-700'}>
                                  Precio (COP) · Opcional
                                </span>
                                {Number(prod.price) >= PROMO_MIN_PRICE && (
                                  <span className="text-[10px] text-emerald-700 normal-case font-bold">
                                    Aplica promo $110k+
                                  </span>
                                )}
                              </label>
                              <input
                                type="number"
                                min={0}
                                step={1000}
                                placeholder="Vacío = Consultar precio"
                                value={prod.price ?? ''}
                                onChange={(e) =>
                                  updateProductField(
                                    prod.id,
                                    'price',
                                    e.target.value === '' ? null : Number(e.target.value)
                                  )
                                }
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
                              <select
                                value={prod.brand}
                                onChange={(e) =>
                                  updateProductField(prod.id, 'brand', e.target.value)
                                }
                                className="w-full bg-[#F5F5F7] rounded-xl px-3 py-2 text-xs font-bold outline-none"
                              >
                                {BRANDS.map((b) => (
                                  <option key={b.id} value={b.id}>
                                    {b.id}
                                  </option>
                                ))}
                                <option value="Otra">Otra</option>
                              </select>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">
                                  Género
                                </label>
                                <select
                                  value={prod.gender}
                                  onChange={(e) =>
                                    updateProductField(prod.id, 'gender', e.target.value)
                                  }
                                  className="w-full bg-[#F5F5F7] rounded-xl px-2.5 py-2 text-xs font-bold outline-none"
                                >
                                  <option value="Unisex">Unisex</option>
                                  <option value="Hombre">Hombre</option>
                                  <option value="Mujer">Mujer</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">
                                  Estilo
                                </label>
                                <select
                                  value={prod.category}
                                  onChange={(e) =>
                                    updateProductField(prod.id, 'category', e.target.value)
                                  }
                                  className="w-full bg-[#F5F5F7] rounded-xl px-2.5 py-2 text-xs font-bold outline-none"
                                >
                                  <option value="Urbanos">Urbanos</option>
                                  <option value="Clásicos">Clásicos</option>
                                  <option value="Deportivos">Deportivos</option>
                                  <option value="Running">Running</option>
                                </select>
                              </div>
                            </div>
                          </div>

                          {/* Plantillas rápidas y tallas disponibles */}
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                              <span className="text-[11px] font-bold uppercase text-neutral-500">
                                Tallas disponibles (CO)
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => applySizeTemplate(prod.id, [37, 38, 39, 40, 41, 42])}
                                  className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
                                >
                                  Hombre (37-42)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => applySizeTemplate(prod.id, [35, 36, 37, 38, 39])}
                                  className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
                                >
                                  Dama (35-39)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => applySizeTemplate(prod.id, [35, 36, 37, 38, 39, 40, 41, 42])}
                                  className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
                                >
                                  Unisex
                                </button>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {ALL_SIZES.map((sz) => {
                                const has = prod.sizes.includes(sz);
                                return (
                                  <button
                                    key={sz}
                                    type="button"
                                    onClick={() => toggleProductSize(prod.id, sz)}
                                    className={`w-9 h-8 rounded-lg text-xs font-bold border transition-colors ${
                                      has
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

                          {/* Barra inferior de publicación y acciones */}
                          <div className="pt-3 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">
                            {!hasValidPrice ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                {isVisiblePublic
                                  ? 'Visible en tienda como "Consultar precio"'
                                  : 'Sin precio: puedes publicarlo para cotizar por WhatsApp'}
                              </span>
                            ) : (
                              <span className="text-xs text-neutral-500">
                                Precio público:{' '}
                                <strong className="text-neutral-900">{formatCOP(Number(prod.price))}</strong>
                                {' · '}
                                Cobrados: <strong className="text-emerald-700">{prod.soldCount || 0}</strong>
                              </span>
                            )}

                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => deleteProduct(prod.id)}
                                className="px-3 py-2 rounded-xl text-xs font-semibold text-neutral-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                              >
                                Eliminar
                              </button>

                              {isVisiblePublic ? (
                                <button
                                  type="button"
                                  onClick={() => unpublishProduct(prod)}
                                  className="px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 transition-all"
                                >
                                  <EyeOff className="w-3.5 h-3.5" />
                                  Ocultar (Borrador)
                                </button>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => publishProductAsQuote(prod)}
                                    className="px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 transition-all"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                    Publicar como &quot;Consultar precio&quot;
                                  </button>
                                  <button
                                    type="button"
                                    disabled={!hasValidPrice}
                                    onClick={() => publishProductWithPrice(prod)}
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
                })}
              </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* PESTAÑA 2: GESTIÓN DE PEDIDOS WHATSAPP Y CIERRE DE COBRO         */}
        {/* ================================================================ */}
        {activeTab === 'orders' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-neutral-950">
                  Pedidos recibidos desde la tienda
                </h2>
                <p className="text-xs text-neutral-500">
                  Cotiza los pares sin precio aquí mismo para recalcular el descuento múltiple y actualizar el catálogo. Solo suma a ventas al <strong>&quot;Marcar como Cobrado&quot;</strong>.
                </p>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {[
                  { id: 'all', label: 'Todos' },
                  { id: 'pending_quote', label: 'Por cotizar', count: pendingQuoteCount, amber: true },
                  { id: 'pending_confirm', label: 'Por confirmar' },
                  { id: 'confirmed', label: 'Confirmados' },
                  { id: 'ordered', label: 'Encargados' },
                  { id: 'paid', label: 'Cobrados' },
                  { id: 'cancelled', label: 'Cancelados' }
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

            {/* Buscador de pedidos por nombre completo (ignora tildes y mayúsculas) */}
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar por nombre (ej. Maria), código #PED o zapato..."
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

            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-neutral-200/80 space-y-2">
                <Package className="w-8 h-8 text-neutral-300 mx-auto" />
                <p className="text-sm font-bold text-neutral-900">
                  {orderSearchQuery
                    ? `No encontramos pedidos para "${orderSearchQuery}"`
                    : 'No hay pedidos en este estado'}
                </p>
                {(orderSearchQuery || orderFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setOrderSearchQuery('');
                      setOrderFilter('all');
                    }}
                    className="text-xs font-bold text-neutral-900 underline"
                  >
                    Limpiar búsqueda y ver todos
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredOrders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending_confirm;
                  const isEditingName = editingOrderNameId === order.id;

                  return (
                    <div
                      key={order.id}
                      className="bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-sm flex flex-col justify-between gap-4"
                    >
                      <div>
                        {/* Encabezado de tarjeta del pedido */}
                        <div className="flex items-start justify-between gap-3 pb-3 border-b border-neutral-100">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-black text-neutral-950">
                                #{order.id}
                              </span>
                              <span
                                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${meta.badgeClass}`}
                              >
                                {meta.label}
                              </span>
                            </div>

                            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-neutral-500 flex-wrap">
                              <Clock className="w-3.5 h-3.5 shrink-0" />
                              <span>{order.createdAt}</span>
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
                                    onClick={() => {
                                      if (editingOrderNameValue.trim().length >= 2) {
                                        onUpdateOrderCustomerName(order.id, editingOrderNameValue.trim());
                                      }
                                      setEditingOrderNameId(null);
                                    }}
                                    className="p-1 rounded-lg bg-neutral-950 text-white"
                                  >
                                    <Check className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingOrderNameId(null)}
                                    className="p-1 rounded-lg bg-neutral-200 text-neutral-700"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ) : (
                                <span className="inline-flex items-center gap-1 font-bold text-neutral-900">
                                  {order.customerName}
                                  <button
                                    type="button"
                                    title="Editar nombre del cliente"
                                    onClick={() => {
                                      setEditingOrderNameId(order.id);
                                      setEditingOrderNameValue(order.customerName);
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
                              {order.summary.hasUnpriced ? 'Parcial + por cotizar' : 'Total'}
                            </span>
                            <span className="text-base font-black text-neutral-950">
                              {order.summary.hasUnpriced && order.summary.subtotal === 0
                                ? 'Por cotizar'
                                : formatCOP(order.summary.total)}
                            </span>
                          </div>
                        </div>

                        {/* Pares del pedido (con cotización sincronizada en línea para pares sin precio) */}
                        <div className="py-3 space-y-2.5">
                          {order.items.map((item) => {
                            const isUnpriced = !item.price || Number(item.price) <= 0;
                            const inputKey = `${order.id}-${item.key}`;
                            const inputVal = quoteInputs[inputKey] ?? '';
                            const syncCatalog = quoteSyncCatalog[inputKey] !== false;

                            return (
                              <div
                                key={item.key}
                                className={`rounded-2xl p-2.5 ${
                                  isUnpriced
                                    ? 'bg-amber-50/90 border border-amber-300'
                                    : 'bg-[#F5F5F7]'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 rounded-xl bg-white p-1 shrink-0 flex items-center justify-center overflow-hidden">
                                    <ProductVisual
                                      silhouette={item.silhouette}
                                      color={item.color}
                                      alt={item.name}
                                      className="w-full h-full"
                                    />
                                  </div>
                                  <div className="min-w-0 flex-1 text-xs">
                                    <p className="font-bold text-neutral-900 truncate">{item.name}</p>
                                    <p className="text-neutral-500">
                                      {item.color?.name} · Talla {item.size} · Cant: {item.qty}
                                    </p>
                                  </div>
                                  {isUnpriced ? (
                                    <span className="text-[11px] font-bold text-amber-900 bg-amber-200/70 px-2 py-0.5 rounded-lg shrink-0">
                                      Por cotizar
                                    </span>
                                  ) : (
                                    <span className="text-xs font-bold text-neutral-900 pr-1 shrink-0">
                                      {formatCOP(item.price * item.qty)}
                                    </span>
                                  )}
                                </div>

                                {isUnpriced && (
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
                                          placeholder="Asignar precio (ej. 130000)"
                                          value={inputVal}
                                          onChange={(e) =>
                                            setQuoteInputs((prev) => ({
                                              ...prev,
                                              [inputKey]: e.target.value
                                            }))
                                          }
                                          className="w-full bg-white border border-amber-300 focus:border-neutral-950 rounded-xl pl-7 pr-3 py-1.5 text-xs font-bold outline-none"
                                        />
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const num = Number(inputVal);
                                          if (!num || num <= 0) {
                                            showToast('Ingresa un precio válido mayor a $0');
                                            return;
                                          }
                                          onAssignOrderItemPrice(
                                            order.id,
                                            item.key,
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
                                            [inputKey]: e.target.checked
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

                        {order.summary.volumeDiscount > 0 && (
                          <p className="text-[11px] font-semibold text-emerald-700">
                            Descuento compra múltiple aplicado: -{formatCOP(order.summary.volumeDiscount)}
                          </p>
                        )}
                      </div>

                      {/* Acciones de transición de estado */}
                      <div className="pt-3 border-t border-neutral-100 flex flex-wrap items-center gap-2">
                        {order.status === 'pending_quote' && (
                          <div className="w-full flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-amber-800 inline-flex items-center gap-1.5">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              Asigna precio arriba para recalcular y habilitar cobro
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateOrderStatus(order.id, 'cancelled')}
                              className="py-1.5 px-3 bg-neutral-100 hover:bg-red-50 hover:text-red-600 text-neutral-600 text-xs font-semibold rounded-xl shrink-0"
                            >
                              Cancelar
                            </button>
                          </div>
                        )}

                        {order.status === 'pending_confirm' && (
                          <>
                            {order.quoteReady && (
                              <button
                                type="button"
                                onClick={() => setQuotePreviewOrder(order)}
                                className="w-full py-2.5 px-3 bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5 shadow-sm"
                              >
                                <MessageCircle className="w-4 h-4" />
                                Enviar cotización por WhatsApp
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onUpdateOrderStatus(order.id, 'confirmed')}
                              className="flex-1 py-2.5 px-3 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold rounded-xl"
                            >
                              Cliente confirmó en chat
                            </button>
                            <button
                              type="button"
                              onClick={() => onUpdateOrderStatus(order.id, 'cancelled')}
                              className="py-2.5 px-3 bg-neutral-100 hover:bg-red-50 hover:text-red-600 text-neutral-600 text-xs font-semibold rounded-xl"
                            >
                              Cancelar
                            </button>
                          </>
                        )}

                        {order.status === 'confirmed' && (
                          <button
                            type="button"
                            onClick={() => onUpdateOrderStatus(order.id, 'ordered')}
                            className="flex-1 py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5"
                          >
                            <Truck className="w-4 h-4" />
                            Marcar como Encargado / En entrega
                          </button>
                        )}

                        {order.status === 'ordered' && (
                          <button
                            type="button"
                            disabled={order.summary.hasUnpriced}
                            onClick={() => onUpdateOrderStatus(order.id, 'paid')}
                            className={`flex-1 py-2.5 px-3 text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5 shadow-sm ${
                              order.summary.hasUnpriced
                                ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            }`}
                          >
                            <DollarSign className="w-4 h-4" />
                            Marcar como Cobrado (Sumar venta)
                          </button>
                        )}

                        {order.status === 'paid' && (
                          <div className="w-full flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                              <CheckCircle2 className="w-4 h-4" />
                              Venta contabilizada
                            </span>
                            {order.reviewSent ? (
                              <span className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold inline-flex items-center gap-1.5">
                                <MessageCircle className="w-3.5 h-3.5" />
                                Mensaje reseña 2% enviado ✓
                              </span>
                            ) : (
                              <a
                                href={`https://wa.me/${order.customerPhone || storeWhatsApp}?text=${encodeURIComponent(
                                  buildReviewWhatsAppMessage(order)
                                )}`}
                                target="_blank"
                                rel="noreferrer"
                                onClick={() => onMarkReviewSent(order.id)}
                                className="px-3.5 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold inline-flex items-center gap-1.5"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                Enviar mensaje reseña (2% OFF)
                              </a>
                            )}
                          </div>
                        )}

                        {order.status === 'cancelled' && (
                          <span className="text-xs text-neutral-400 font-medium">
                            Pedido cancelado · No sumó a ventas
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
        {/* PESTAÑA 3: MÉTRICAS Y RESUMEN DE VENTAS COBRADAS                 */}
        {/* ================================================================ */}
        {activeTab === 'metrics' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-3xl p-5 border border-neutral-200/80">
                <span className="text-xs font-bold text-neutral-500 uppercase">Ingresos cobrados</span>
                <p className="text-3xl font-black text-neutral-950 mt-1">
                  {formatCOP(recordedSalesRevenue)}
                </p>
                <span className="text-xs text-emerald-700 font-semibold mt-1 block">
                  {recordedSalesCount} ventas confirmadas ({paidPairsCount} pares nuevos hoy)
                </span>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-neutral-200/80">
                <span className="text-xs font-bold text-neutral-500 uppercase">Pedidos por cotizar</span>
                <p className="text-3xl font-black text-amber-600 mt-1">{pendingQuoteCount}</p>
                <span className="text-xs text-neutral-500 mt-1 block">
                  Esperando asignación de precio
                </span>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-neutral-200/80">
                <span className="text-xs font-bold text-neutral-500 uppercase">Pedidos en curso</span>
                <p className="text-3xl font-black text-neutral-950 mt-1">{pendingOrdersCount}</p>
                <span className="text-xs text-neutral-500 mt-1 block">
                  Confirmación, encargo o entrega
                </span>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-neutral-200/80">
                <span className="text-xs font-bold text-neutral-500 uppercase">Reseñas 2% enviadas</span>
                <p className="text-3xl font-black text-emerald-700 mt-1">{reviewSentCount}</p>
                <span className="text-xs text-neutral-500 mt-1 block">
                  Invitaciones postventa activas
                </span>
              </div>
            </div>

            {/* Ranking interno de referencias más vendidas */}
            <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-neutral-950">
                  Referencias líderes en ventas cobradas
                </h3>
                <span className="text-xs text-neutral-500">Sincronizado con el Top 10 público</span>
              </div>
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
                      {prod.soldCount || 0} und.
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Configuración rápida de WhatsApp y Redes de la tienda */}
            <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-neutral-950">
                    WhatsApp receptor y redes sociales
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Actualmente en modo prueba con tu número. Cuando quieras pasar al número del dueño, cámbialo aquí con indicativo 57.
                  </p>
                </div>
                <a
                  href={STORE_INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-neutral-100 hover:bg-neutral-200 text-xs font-bold text-neutral-900 self-start"
                >
                  <InstagramIcon className="w-3.5 h-3.5" />
                  {STORE_INSTAGRAM_HANDLE}
                </a>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 max-w-lg">
                <input
                  type="text"
                  value={waNumberInput}
                  onChange={(e) => setWaNumberInput(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="Ej: 573005190635"
                  className="flex-1 bg-[#F5F5F7] border border-neutral-200 focus:border-neutral-950 rounded-xl px-3.5 py-2.5 text-sm font-bold outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const digits = waNumberInput.replace(/\D/g, '');
                    if (digits.length < 10) {
                      showToast('Ingresa un número de WhatsApp válido (incluyendo 57)');
                      return;
                    }
                    const formatted = digits.startsWith('57') ? digits : `57${digits}`;
                    onUpdateStoreWhatsApp(formatted);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold shrink-0"
                >
                  Guardar WhatsApp
                </button>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-neutral-200/80">
              <h3 className="text-base font-extrabold text-neutral-950 mb-2">
                Stack 100% gratuito ($0/mes) listo para producción
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#F5F5F7]">
                  <p className="font-bold text-neutral-900">1. GitHub + Vercel Free</p>
                  <p className="text-neutral-600 mt-1">Hosting gratis con HTTPS y función privada para proteger tu clave de IA.</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#F5F5F7]">
                  <p className="font-bold text-neutral-900">2. Supabase Free</p>
                  <p className="text-neutral-600 mt-1">Base de datos, login privado del /admin y almacenamiento de fotos.</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#F5F5F7]">
                  <p className="font-bold text-neutral-900">3. Gemini API Free</p>
                  <p className="text-neutral-600 mt-1">Detecta marca, modelo y color automáticamente al subir fotos.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal de vista previa del mensaje de cotización listo para WhatsApp */}
      {quotePreviewOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setQuotePreviewOrder(null)}
        >
          <div
            className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-neutral-950">
                Cotización lista · #{quotePreviewOrder.id}
              </h3>
              <button
                type="button"
                onClick={() => setQuotePreviewOrder(null)}
                className="p-2 rounded-full bg-neutral-100 hover:bg-neutral-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#ECE5DD] rounded-2xl p-4">
              <div className="bg-[#DCF8C6] rounded-2xl p-3.5 text-xs text-neutral-900 whitespace-pre-line leading-relaxed shadow-sm">
                {buildQuoteWhatsAppMessage(quotePreviewOrder)}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (navigator.clipboard) {
                    navigator.clipboard.writeText(buildQuoteWhatsAppMessage(quotePreviewOrder));
                    showToast('Mensaje de cotización copiado');
                  }
                }}
                className="flex-1 py-3 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                Copiar texto
              </button>
              <a
                href={`https://wa.me/${quotePreviewOrder.customerPhone || storeWhatsApp}?text=${encodeURIComponent(
                  buildQuoteWhatsAppMessage(quotePreviewOrder)
                )}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                Abrir WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// APLICACIÓN PRINCIPAL
// ============================================================================
export default function App() {
  // --- Navegación principal: Tienda pública vs Panel Admin ---
  const [appView, setAppView] = useState('store'); // 'store' | 'admin'

  // --- Estado de catálogo, pedidos y métricas cobradas ---
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [recordedSalesCount, setRecordedSalesCount] = useState(42);
  const [recordedSalesRevenue, setRecordedSalesRevenue] = useState(5840000);
  const [storeWhatsApp, setStoreWhatsApp] = useState(STORE_WHATSAPP_NUMBER);
  // --- Filtros y búsqueda de la tienda ---
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColorFilter, setSelectedColorFilter] = useState(null);
  const [selectedGender, setSelectedGender] = useState('Todos');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [maxPrice, setMaxPrice] = useState(200000);
  const [onlyPromoEligible, setOnlyPromoEligible] = useState(false);
  const [includeQuoteProducts, setIncludeQuoteProducts] = useState(true);
  const [sortBy, setSortBy] = useState('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // --- Detalle de producto ---
  const [activeProduct, setActiveProduct] = useState(null);
  const [detailColorIdx, setDetailColorIdx] = useState(0);
  const [detailSize, setDetailSize] = useState(null);
  const [detailQty, setDetailQty] = useState(1);

  // --- Guía de tallas y modal de dinámica ---
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [promoModalOpen, setPromoModalOpen] = useState(false);

  // --- Carrito y WhatsApp ---
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [customerFullName, setCustomerFullName] = useState('');
  const [customerNameError, setCustomerNameError] = useState(false);

  // --- Simulador de WhatsApp ---
  const [whatsappSimOpen, setWhatsappSimOpen] = useState(false);
  const [currentOrderId, setCurrentOrderId] = useState(null);
  const [orderSnapshot, setOrderSnapshot] = useState(null);
  const [orderStatus, setOrderStatus] = useState('pending_confirm');
  const [reviewMessageSent, setReviewMessageSent] = useState(false);

  // --- Toast ---
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  // --- Referencia del carrusel Top 10 más vendidos (wheel horizontal) ---
  const bestsellersRef = useRef(null);

  const showToast = (msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  };

  // Escucha la rueda del ratón SOLO cuando el cursor está sobre el carrusel Top 10
  useEffect(() => {
    const el = bestsellersRef.current;
    if (!el || appView !== 'store') return;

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
  }, [appView, products]);

  const scrollBestsellers = (direction) => {
    if (!bestsellersRef.current) return;
    bestsellersRef.current.scrollBy({
      left: direction * 300,
      behavior: 'smooth'
    });
  };

  // --- Productos públicos y Top 10 dinámico ---
  const publicProducts = useMemo(() => products.filter((p) => p.published), [products]);

  const top10Bestsellers = useMemo(() => {
    return [...publicProducts]
      .sort(
        (a, b) =>
          (b.soldCount || 0) - (a.soldCount || 0) ||
          (b.lastSoldAt || 0) - (a.lastSoldAt || 0) ||
          (b.reviewCount || 0) - (a.reviewCount || 0)
      )
      .slice(0, 10);
  }, [publicProducts]);

  const pendingAdminBadgeCount = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status === 'pending_quote' ||
          o.status === 'pending_confirm' ||
          o.status === 'confirmed' ||
          o.status === 'ordered'
      ).length,
    [orders]
  );

  // --- Filtros ---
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
    setMaxPrice(200000);
    setOnlyPromoEligible(false);
    setIncludeQuoteProducts(true);
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedBrand) count++;
    if (selectedSizes.length > 0) count++;
    if (selectedColorFilter) count++;
    if (selectedGender !== 'Todos') count++;
    if (selectedCategory !== 'Todas') count++;
    if (maxPrice < 200000) count++;
    if (onlyPromoEligible) count++;
    if (!includeQuoteProducts) count++;
    return count;
  }, [
    selectedBrand,
    selectedSizes,
    selectedColorFilter,
    selectedGender,
    selectedCategory,
    maxPrice,
    onlyPromoEligible,
    includeQuoteProducts
  ]);

  const filteredProducts = useMemo(() => {
    const q = normalizeSearchText(searchQuery);
    const colorObj = COLOR_FILTERS.find((c) => c.id === selectedColorFilter);

    let list = publicProducts.filter((p) => {
      const hasPrice = p.price !== null && Number(p.price) > 0;
      if (q) {
        const matchText = normalizeSearchText(
          `${p.name} ${p.brand} ${p.category} ${p.colors.map((c) => c.name).join(' ')}`
        );
        if (!matchText.includes(q)) return false;
      }
      if (selectedBrand && p.brand !== selectedBrand) return false;
      if (selectedGender !== 'Todos' && p.gender !== selectedGender) return false;
      if (selectedCategory !== 'Todas' && p.category !== selectedCategory) return false;
      if (!hasPrice && !includeQuoteProducts) return false;
      if (hasPrice && Number(p.price) > maxPrice) return false;
      if (onlyPromoEligible && (!hasPrice || Number(p.price) < PROMO_MIN_PRICE)) return false;
      if (selectedSizes.length > 0 && !selectedSizes.some((s) => p.sizes.includes(s))) {
        return false;
      }
      if (colorObj) {
        const hasColor = p.colors.some((c) => {
          const normColorName = normalizeSearchText(c.name);
          const normColorId = normalizeSearchText(c.id);
          return colorObj.match.some(
            (kw) => normColorName.includes(kw) || normColorId.includes(kw)
          );
        });
        if (!hasColor) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => {
        const pa = a.price ? Number(a.price) : Number.MAX_SAFE_INTEGER;
        const pb = b.price ? Number(b.price) : Number.MAX_SAFE_INTEGER;
        return pa - pb;
      });
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => {
        const pa = a.price ? Number(a.price) : -1;
        const pb = b.price ? Number(b.price) : -1;
        return pb - pa;
      });
    } else if (sortBy === 'bestsellers') {
      list = [...list].sort(
        (a, b) =>
          (b.soldCount || 0) - (a.soldCount || 0) ||
          (b.lastSoldAt || 0) - (a.lastSoldAt || 0) ||
          (b.reviewCount || 0) - (a.reviewCount || 0)
      );
    }
    return list;
  }, [
    publicProducts,
    searchQuery,
    selectedBrand,
    selectedGender,
    selectedCategory,
    maxPrice,
    onlyPromoEligible,
    includeQuoteProducts,
    selectedSizes,
    selectedColorFilter,
    sortBy
  ]);

  // --- Cálculo del Carrito y Dinámica Progresiva ---
  const cartSummary = useMemo(
    () => calculateItemsSummary(cart, couponApplied),
    [cart, couponApplied]
  );

  // --- Handlers del Detalle de Producto ---
  const openProductDetail = (product, colorIdx = 0) => {
    setActiveProduct(product);
    setDetailColorIdx(colorIdx);
    setDetailSize(product.sizes.includes(39) ? 39 : product.sizes[0] || null);
    setDetailQty(1);
  };

  const handleAddToCart = () => {
    if (!activeProduct) return;
    if (!detailSize) {
      showToast('Selecciona una talla antes de agregar');
      return;
    }
    const chosenColor = activeProduct.colors[detailColorIdx] || activeProduct.colors[0];
    const cartKey = `${activeProduct.id}-${chosenColor.id}-${detailSize}`;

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
          price:
            activeProduct.price !== null && Number(activeProduct.price) > 0
              ? Number(activeProduct.price)
              : null,
          silhouette: activeProduct.silhouette,
          color: chosenColor,
          size: detailSize,
          qty: detailQty
        }
      ];
    });

    setActiveProduct(null);
    setCartOpen(true);
    showToast(`Agregado: ${activeProduct.name} (Talla ${detailSize})`);
  };

  const updateCartItemQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((it) => (it.key === key ? { ...it, qty: it.qty + delta } : it))
        .filter((it) => it.qty > 0)
    );
  };

  const removeCartItem = (key) => {
    setCart((prev) => prev.filter((it) => it.key !== key));
  };

  const handleApplyCoupon = () => {
    if (normalizeSearchText(couponInput) === normalizeSearchText(REVIEW_COUPON_CODE)) {
      setCouponApplied(true);
      showToast('Cupón RESENA2 aplicado: 2% OFF adicional');
    } else {
      showToast(`Código no válido. Prueba con ${REVIEW_COUPON_CODE}`);
    }
  };

  const buildWhatsAppMessage = (orderId, items, summary, customerName = '') => {
    const pricedItems = items.filter((it) => it.price && Number(it.price) > 0);
    const unpricedItems = items.filter((it) => !it.price || Number(it.price) <= 0);

    const parts = [
      `Hola ${STORE_BRAND_NAME} 👟 Soy *${customerName || 'Cliente'}* y armé mi selección *#${orderId}* desde el catálogo:`,
      ''
    ];

    if (pricedItems.length > 0) {
      parts.push('*Pares con precio:*');
      pricedItems.forEach((item, idx) => {
        parts.push(
          `${idx + 1}. *${item.name}* (${item.color?.name || 'Color'}) - Talla ${item.size} x${item.qty} = ${formatCOP(
            item.price * item.qty
          )}`
        );
      });
      parts.push('');
    }

    if (unpricedItems.length > 0) {
      parts.push('*Pares por cotizar:*');
      unpricedItems.forEach((item, idx) => {
        parts.push(
          `${idx + 1}. *${item.name}* (${item.color?.name || 'Color'}) - Talla ${item.size} x${item.qty} - [PRECIO POR CONFIRMAR]`
        );
      });
      parts.push('');
    }

    if (pricedItems.length > 0) {
      parts.push(`Subtotal confirmado: ${formatCOP(summary.subtotal)}`);
      if (summary.volumeDiscount > 0) {
        parts.push(`Descuento compra múltiple: -${formatCOP(summary.volumeDiscount)}`);
      }
      if (summary.reviewDiscount > 0) {
        parts.push(`Cupón reseña (2%): -${formatCOP(summary.reviewDiscount)}`);
      }
    }

    if (summary.hasUnpriced && pricedItems.length > 0) {
      parts.push(
        `*Total parcial: ${formatCOP(summary.total)} + ${summary.unpricedPairs} par(es) por cotizar*`
      );
    } else if (summary.hasUnpriced) {
      parts.push('*Total: Por cotizar en WhatsApp*');
    } else {
      parts.push(`*Total estimado: ${formatCOP(summary.total)}*`);
    }

    parts.push('');
    parts.push(
      summary.hasUnpriced
        ? 'Quedo atento al precio de los pares por cotizar para confirmar el encargo.'
        : 'Quedo atento para confirmar el encargo.'
    );
    return parts.join('\n');
  };

  // --- Disparo del envío a WhatsApp (registra pedido en Admin + abre simulador) ---
  const handleSendToWhatsApp = () => {
    if (cart.length === 0) return;
    const cleanName = customerFullName.trim();
    if (cleanName.length < 3) {
      setCustomerNameError(true);
      showToast('Ingresa tu nombre completo antes de enviar el pedido');
      return;
    }

    const generatedId = `PED-${Math.floor(400 + Math.random() * 599)}`;
    const snapshot = {
      customerName: cleanName,
      items: [...cart],
      summary: { ...cartSummary }
    };
    const initialStatus = snapshot.summary.hasUnpriced ? 'pending_quote' : 'pending_confirm';

    setOrders((prev) => [
      {
        id: generatedId,
        createdAt: 'Justo ahora',
        customerName: cleanName,
        customerPhone: storeWhatsApp,
        status: initialStatus,
        reviewSent: false,
        couponApplied,
        quoteReady: false,
        quotedItemsNote: [],
        items: snapshot.items,
        summary: snapshot.summary
      },
      ...prev
    ]);

    setCurrentOrderId(generatedId);
    setOrderSnapshot(snapshot);
    setOrderStatus(initialStatus);
    setReviewMessageSent(false);
    setCartOpen(false);
    setWhatsappSimOpen(true);
  };

  // --- Editar nombre del cliente desde el Admin ---
  const handleUpdateOrderCustomerName = (orderId, newName) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, customerName: newName } : o))
    );
    showToast('Nombre del cliente actualizado');
  };

  // --- Cotización sincronizada en doble vía desde el Panel Administrador ---
  const handleAssignOrderItemPrice = (orderId, itemKey, numericPrice, updateCatalog) => {
    let targetProductId = null;
    let targetProductName = '';
    let transitionedToConfirm = false;

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;

        const updatedItems = order.items.map((item) => {
          if (item.key !== itemKey) return item;
          targetProductId = item.productId;
          targetProductName = item.name;
          return { ...item, price: numericPrice };
        });

        const updatedSummary = calculateItemsSummary(updatedItems, Boolean(order.couponApplied));
        const nextStatus =
          order.status === 'pending_quote' && !updatedSummary.hasUnpriced
            ? 'pending_confirm'
            : order.status;

        if (order.status === 'pending_quote' && nextStatus === 'pending_confirm') {
          transitionedToConfirm = true;
        }

        const nextQuotedNote = [
          ...(order.quotedItemsNote || []),
          { name: targetProductName, price: numericPrice }
        ];

        const updatedOrder = {
          ...order,
          items: updatedItems,
          summary: updatedSummary,
          status: nextStatus,
          quoteReady: !updatedSummary.hasUnpriced,
          quotedItemsNote: nextQuotedNote
        };

        if (orderId === currentOrderId) {
          setOrderSnapshot({
            customerName: updatedOrder.customerName,
            items: updatedOrder.items,
            summary: updatedOrder.summary
          });
          setOrderStatus(updatedOrder.status);
        }

        return updatedOrder;
      })
    );

    if (updateCatalog && targetProductId) {
      setProducts((prev) =>
        prev.map((p) => (p.id === targetProductId ? { ...p, price: numericPrice } : p))
      );
    }

    if (transitionedToConfirm) {
      showToast(
        updateCatalog
          ? `Cotización guardada, catálogo actualizado (${formatCOP(numericPrice)}) y descuento recalculado`
          : 'Cotización guardada y descuento recalculado · Listo para enviar al cliente'
      );
    } else {
      showToast(
        updateCatalog
          ? `Precio asignado (${formatCOP(numericPrice)}) y actualizado en la tienda`
          : `Precio asignado (${formatCOP(numericPrice)})`
      );
    }
  };

  // --- Actualización unificada de estados de pedido (suma ventas SOLO al cobrar) ---
  const handleUpdateOrderStatus = (orderId, nextStatus) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder || targetOrder.status === nextStatus) return;

    if (nextStatus === 'paid' && targetOrder.summary?.hasUnpriced) {
      showToast('No puedes cobrar un pedido con pares pendientes por cotizar');
      return;
    }

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );

    if (orderId === currentOrderId) {
      setOrderStatus(nextStatus);
    }

    if (nextStatus === 'paid') {
      const soldByProduct = {};
      targetOrder.items.forEach((it) => {
        soldByProduct[it.productId] = (soldByProduct[it.productId] || 0) + it.qty;
      });

      const nowTs = Date.now();
      setProducts((prev) =>
        prev.map((p) =>
          soldByProduct[p.id]
            ? {
                ...p,
                soldCount: (p.soldCount || 0) + soldByProduct[p.id],
                lastSoldAt: nowTs
              }
            : p
        )
      );

      setRecordedSalesCount((c) => c + 1);
      setRecordedSalesRevenue((r) => r + (targetOrder.summary?.total || 0));
      if (orderId === currentOrderId) {
        setCart([]);
        setReviewMessageSent(true);
      }
      showToast(`Pedido #${orderId} cobrado: ventas y Top 10 más vendidos actualizados`);
    } else if (nextStatus === 'confirmed') {
      showToast(`Pedido #${orderId} confirmado por el cliente · Listo para encargar`);
    } else if (nextStatus === 'ordered') {
      showToast(`Pedido #${orderId} marcado como Encargado / En entrega`);
    } else if (nextStatus === 'cancelled') {
      showToast(`Pedido #${orderId} cancelado`);
    }
  };

  const handleMarkReviewSent = (orderId) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, reviewSent: true } : o))
    );
    showToast('Mensaje de reseña 2% marcado como enviado');
  };

  // --- Vista de Panel Administrador ---
  if (appView === 'admin') {
    return (
      <>
        <AdminPanel
          products={products}
          setProducts={setProducts}
          orders={orders}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onUpdateOrderCustomerName={handleUpdateOrderCustomerName}
          onAssignOrderItemPrice={handleAssignOrderItemPrice}
          onMarkReviewSent={handleMarkReviewSent}
          recordedSalesCount={recordedSalesCount}
          recordedSalesRevenue={recordedSalesRevenue}
          storeWhatsApp={storeWhatsApp}
          onUpdateStoreWhatsApp={(num) => {
            setStoreWhatsApp(num);
            showToast(`WhatsApp de pedidos actualizado a +${num}`);
          }}
          onBackToStore={() => setAppView('store')}
          showToast={showToast}
        />
        {toast && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] bg-neutral-950 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-xl border border-neutral-800">
            {toast}
          </div>
        )}
      </>
    );
  }

  // --- Vista de Tienda Pública ---
  return (
    <div className="min-h-screen bg-white text-neutral-950 flex flex-col">
      {/* 1. BARRA SUPERIOR FIJA: DINÁMICA DE DESCUENTO POR COMPRA MÚLTIPLE */}
      <div className="sticky top-0 z-40">
        <div className="bg-neutral-950 text-white text-[11px] sm:text-xs py-2 px-3 text-center">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 font-bold text-emerald-400">
              <Tag className="w-3.5 h-3.5" />
              Dinámica de descuento por compra múltiple desde $110.000:
            </span>
            <span className="text-neutral-200">
              2 pares <strong>-$10.000</strong> · 3 pares <strong>-$20.000</strong> · 4 pares <strong>-$30.000</strong>
            </span>
            <button
              type="button"
              onClick={() => setPromoModalOpen(true)}
              className="underline text-emerald-300 hover:text-white font-semibold ml-1"
            >
              Ver cómo funciona
            </button>
          </div>
        </div>

        {/* 2. ENCABEZADO COMPACTO */}
        <header className="bg-white/95 backdrop-blur-md border-b border-neutral-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            {/* Logo */}
            <button
              type="button"
              onClick={clearAllFilters}
              className="flex items-center gap-2.5 shrink-0"
            >
              <BrandLogo />
              <div className="text-left leading-none">
                <span className="block text-sm sm:text-base font-black tracking-tight">
                  {STORE_BRAND_NAME}
                </span>
                <span className="hidden sm:block text-[10px] text-neutral-500 font-medium mt-0.5">
                  Valledupar · Envíos nacionales · {recordedSalesCount} ventas
                </span>
              </div>
            </button>

            {/* Buscador central */}
            <div className="flex-1 max-w-md relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar modelo, marca o color..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#F5F5F7] focus:bg-white border border-transparent focus:border-neutral-300 rounded-full pl-10 pr-9 py-2 text-xs sm:text-sm outline-none transition-all"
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

            {/* Acciones derecha: Instagram + Guía de tallas + Panel Admin + Carrito */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <a
                href={STORE_INSTAGRAM_URL}
                target="_blank"
                rel="noreferrer"
                title={`Síguenos en Instagram (${STORE_INSTAGRAM_HANDLE})`}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#F7F3EC] hover:bg-[#EFE7DA] border border-[#E5DAC8] text-xs font-bold text-[#7C6247] transition-colors"
              >
                <InstagramIcon className="w-3.5 h-3.5" />
                <span>{STORE_INSTAGRAM_HANDLE}</span>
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
                onClick={() => setAppView('admin')}
                title="Abrir Panel Administrador (Pedidos e Importador IA)"
                className="relative flex items-center gap-1.5 px-3 py-2 rounded-full bg-neutral-100 hover:bg-neutral-200 text-xs font-bold text-neutral-800 transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span className="hidden md:inline">Admin</span>
                {pendingAdminBadgeCount > 0 && (
                  <span
                    className="min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-white text-[10px] font-black flex items-center justify-center"
                    title={`${pendingAdminBadgeCount} pedidos activos / por cotizar`}
                  >
                    {pendingAdminBadgeCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="relative flex items-center gap-2 px-3.5 py-2 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">Mi pedido</span>
                {cartSummary.totalPairs > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-400 text-neutral-950 text-[10px] font-black flex items-center justify-center">
                    {cartSummary.totalPairs}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* CONTENIDO PRINCIPAL */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 space-y-7 flex-1">
        {/* 3. CARRUSEL DE LOGOS DE MARCAS (ESTILO ZAPATOS.ES) */}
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
            {BRANDS.map((brand) => {
              const active = selectedBrand === brand.id;
              return (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => setSelectedBrand(active ? null : brand.id)}
                  className={`shrink-0 px-5 h-12 rounded-2xl border flex items-center justify-center transition-all ${
                    active
                      ? 'bg-neutral-950 text-white border-neutral-950 shadow-sm'
                      : 'bg-white text-neutral-900 border-neutral-200 hover:border-neutral-400'
                  }`}
                >
                  <span className={`text-sm ${brand.style}`}>{brand.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. BANNER COMPACTO DE DINÁMICA DE DESCUENTO POR COMPRA MÚLTIPLE */}
        <section className="rounded-3xl bg-neutral-950 text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <Tag className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold">
                Dinámica de descuento por compra múltiple desde $110.000
              </h2>
              <p className="text-xs text-neutral-300 mt-0.5 leading-relaxed">
                2 pares <strong className="text-emerald-400">-$10.000</strong> · 3 pares{' '}
                <strong className="text-emerald-400">-$20.000</strong> · 4 pares{' '}
                <strong className="text-emerald-400">-$30.000</strong>. Además, deja tu reseña al recibir y obtén <strong>2% OFF</strong> en tu próxima compra.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPromoModalOpen(true)}
            className="shrink-0 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold transition-colors self-start sm:self-center"
          >
            ¿Cómo funciona?
          </button>
        </section>

        {/* 5. LOS 10 MÁS VENDIDOS (WHEEL HORIZONTAL + FLECHAS + BARRA VISIBLE) */}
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
                Usa la rueda del ratón aquí o la barra para desplazarte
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
              <div
                key={`top-${prod.id}`}
                className="w-[170px] sm:w-[215px] shrink-0"
              >
                <ProductCard product={prod} onOpenDetail={openProductDetail} />
              </div>
            ))}
          </div>
        </section>

        {/* 6. BARRA RÁPIDA DE FILTROS EN CELULAR */}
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
            Desde $110.000
          </button>
        </div>

        {/* 7. CATÁLOGO COMPLETO CON BARRA LATERAL DE FILTROS EN ESCRITORIO */}
        <section className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Barra lateral izquierda en Escritorio */}
          <aside className="hidden lg:block w-64 shrink-0 sticky top-[120px] max-h-[calc(100vh-140px)] overflow-y-auto pr-2">
            <FilterContent
              selectedSizes={selectedSizes}
              toggleSize={toggleSize}
              selectedColorFilter={selectedColorFilter}
              setSelectedColorFilter={setSelectedColorFilter}
              selectedGender={selectedGender}
              setSelectedGender={setSelectedGender}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              maxPrice={maxPrice}
              setMaxPrice={setMaxPrice}
              onlyPromoEligible={onlyPromoEligible}
              setOnlyPromoEligible={setOnlyPromoEligible}
              includeQuoteProducts={includeQuoteProducts}
              setIncludeQuoteProducts={setIncludeQuoteProducts}
              onClearAll={clearAllFilters}
              activeFilterCount={activeFilterCount}
            />
          </aside>

          {/* Grilla principal de zapatos */}
          <div className="flex-1 w-full min-w-0">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-neutral-950">
                  {selectedBrand ? `Catálogo ${selectedBrand}` : 'Catálogo completo'}
                </h2>
                <p className="text-xs text-neutral-500">
                  Mostrando {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'referencia' : 'referencias'}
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

            {filteredProducts.length === 0 ? (
              <div className="bg-[#F5F5F7] rounded-3xl p-10 text-center space-y-3">
                <p className="text-sm font-bold text-neutral-900">
                  No encontramos zapatos con esos filtros
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-4 py-2 rounded-full bg-neutral-950 text-white text-xs font-bold"
                >
                  Ver todo el catálogo
                </button>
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

        {/* 8. INVITACIÓN A REDES SOCIALES (INSTAGRAM + WHATSAPP) */}
        <section
          aria-label="Redes sociales JR Trend Shoes"
          className="rounded-3xl bg-[#F7F3EC] border border-[#E6DAC8] p-5 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
        >
          <div className="flex items-start sm:items-center gap-4">
            <BrandLogo size="lg" />
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#9A7F62]">
                <InstagramIcon className="w-3.5 h-3.5" />
                Síguenos en nuestras redes
              </span>
              <h2 className="text-base sm:text-lg font-extrabold text-neutral-950 mt-0.5">
                Conoce nuevos ingresos y clientes reales en {STORE_INSTAGRAM_HANDLE}
              </h2>
              <p className="text-xs text-neutral-600 mt-1 max-w-xl leading-relaxed">
                Tienda virtual de calzado lindo y de calidad · <strong>{STORE_LOCATION_TEXT}</strong>. Síguenos para ver referencias recién llegadas, historias de entregas y promociones especiales.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto shrink-0">
            <a
              href={STORE_INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className="flex-1 md:flex-none px-5 py-3 rounded-2xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <InstagramIcon className="w-4 h-4" />
              Seguir en Instagram
            </a>
            <a
              href={`https://wa.me/${storeWhatsApp}?text=${encodeURIComponent(
                `Hola ${STORE_BRAND_NAME} 👋 Estuve viendo el catálogo y quisiera asesoría con unos zapatos.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="flex-1 md:flex-none px-5 py-3 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Chatear por WhatsApp
            </a>
          </div>
        </section>
      </main>

      {/* Pie de página compacto */}
      <footer className="border-t border-neutral-100 bg-white mt-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-500">
          <p className="font-semibold text-neutral-700">
            © {new Date().getFullYear()} {STORE_BRAND_NAME} · {STORE_LOCATION_TEXT}
          </p>
          <div className="flex items-center gap-4">
            <a
              href={STORE_INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-neutral-950 font-semibold inline-flex items-center gap-1"
            >
              <InstagramIcon className="w-3.5 h-3.5" />
              {STORE_INSTAGRAM_HANDLE}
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

      {/* ==================================================================== */}
      {/* MENÚ DESLIZABLE DE FILTROS EN CELULAR (BOTTOM SHEET)                 */}
      {/* ==================================================================== */}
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
                maxPrice={maxPrice}
                setMaxPrice={setMaxPrice}
                onlyPromoEligible={onlyPromoEligible}
                setOnlyPromoEligible={setOnlyPromoEligible}
                includeQuoteProducts={includeQuoteProducts}
                setIncludeQuoteProducts={setIncludeQuoteProducts}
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

      {/* ==================================================================== */}
      {/* MODAL DE DETALLE DEL ZAPATO (SELECCIÓN RÁPIDA + RESEÑAS)             */}
      {/* ==================================================================== */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
          onClick={() => setActiveProduct(null)}
        >
          <div
            className="bg-white w-full sm:max-w-3xl max-h-[92vh] rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabecera del modal de detalle */}
            <div className="px-5 py-3.5 border-b border-neutral-100 flex items-center justify-between shrink-0">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                {activeProduct.brand} · {activeProduct.category}
              </span>
              <button
                type="button"
                onClick={() => setActiveProduct(null)}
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
                  <div className="aspect-square bg-[#F5F5F7] rounded-3xl p-6 flex items-center justify-center">
                    <ProductVisual
                      silhouette={activeProduct.silhouette}
                      color={activeProduct.colors[detailColorIdx] || activeProduct.colors[0]}
                      alt={activeProduct.name}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-neutral-500 px-1">
                    <span className="inline-flex items-center gap-1 font-semibold text-neutral-800">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {activeProduct.rating} ({activeProduct.reviewCount} reseñas)
                    </span>
                    <span className="font-semibold text-neutral-700">
                      {activeProduct.soldCount || 0} veces comprado
                    </span>
                  </div>
                </div>

                {/* Selección rápida */}
                <div className="flex flex-col">
                  <h2 className="text-xl font-extrabold text-neutral-950 leading-tight">
                    {activeProduct.name}
                  </h2>

                  <div className="mt-2 flex items-center gap-3 flex-wrap">
                    {activeProduct.price !== null && Number(activeProduct.price) > 0 ? (
                      <>
                        <span className="text-2xl font-black text-neutral-950">
                          {formatCOP(activeProduct.price)}
                        </span>
                        {activeProduct.price >= PROMO_MIN_PRICE && (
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
                          Elige tu color y talla, agrégalo a tu pedido y te confirmamos el valor exacto por WhatsApp.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Selector de color con mini-fotos reales (Temu style) */}
                  <div className="mt-5">
                    <p className="text-xs font-bold text-neutral-700 mb-2">
                      Color:{' '}
                      <span className="font-semibold text-neutral-500">
                        {activeProduct.colors[detailColorIdx]?.name}
                      </span>
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      {activeProduct.colors.map((col, idx) => (
                        <button
                          key={col.id || idx}
                          type="button"
                          onClick={() => setDetailColorIdx(idx)}
                          className={`rounded-2xl p-1.5 bg-[#F5F5F7] border-2 transition-all flex flex-col items-center gap-1 ${
                            detailColorIdx === idx
                              ? 'border-neutral-950 bg-white shadow-sm'
                              : 'border-transparent hover:border-neutral-300'
                          }`}
                        >
                          <div className="w-full aspect-square flex items-center justify-center">
                            <ProductVisual
                              silhouette={activeProduct.silhouette}
                              color={col}
                              alt={col.name}
                              className="w-full h-full"
                            />
                          </div>
                          <span className="text-[10px] font-semibold text-neutral-700 truncate w-full text-center">
                            {col.name.split('/')[0]}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tallas CO + enlace a Guía de tallas */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-neutral-700">
                        Talla (CO):{' '}
                        <span className="text-neutral-950">{detailSize || 'Elige'}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setSizeGuideOpen(true)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-neutral-900 underline hover:text-emerald-700"
                      >
                        <Ruler className="w-3.5 h-3.5" />
                        Guía de tallas
                      </button>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {activeProduct.sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setDetailSize(sz)}
                          className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                            detailSize === sz
                              ? 'bg-neutral-950 text-white border-neutral-950'
                              : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-400'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Cantidad */}
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-700">Cantidad</span>
                    <div className="inline-flex items-center border border-neutral-200 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                        className="px-3 py-2 hover:bg-neutral-100 rounded-l-xl"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-4 text-sm font-bold">{detailQty}</span>
                      <button
                        type="button"
                        onClick={() => setDetailQty((q) => q + 1)}
                        className="px-3 py-2 hover:bg-neutral-100 rounded-r-xl"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Botón principal en escritorio */}
                  <div className="mt-6 hidden sm:block">
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className="w-full py-4 bg-neutral-950 hover:bg-neutral-800 text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      {activeProduct.price !== null && Number(activeProduct.price) > 0
                        ? `Agregar a mi pedido · ${formatCOP(activeProduct.price * detailQty)}`
                        : 'Agregar a mi pedido · Por cotizar'}
                    </button>
                    <p className="text-[11px] text-neutral-500 text-center mt-2">
                      Confirmarás tu pedido directo en WhatsApp antes de que lo encarguemos.
                    </p>
                  </div>
                </div>
              </div>

              {/* Bloque de reseñas y ajuste de horma */}
              <div className="mt-7 pt-6 border-t border-neutral-100 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-neutral-950">
                    Reseñas verificadas y ajuste de talla
                  </h3>
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full self-start">
                    Deja tu reseña al recibir y gana 2% OFF
                  </span>
                </div>

                {/* Barras de horma (Temu style) */}
                <div className="grid grid-cols-3 gap-3 bg-[#F5F5F7] rounded-2xl p-3.5 text-center">
                  <div>
                    <span className="block text-[11px] text-neutral-500">Pequeño</span>
                    <span className="text-sm font-black text-neutral-900">
                      {activeProduct.fitStats?.small ?? 5}%
                    </span>
                  </div>
                  <div className="border-x border-neutral-200">
                    <span className="block text-[11px] text-emerald-700 font-bold">
                      Fiel a la talla
                    </span>
                    <span className="text-sm font-black text-emerald-700">
                      {activeProduct.fitStats?.trueToSize ?? 90}%
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-neutral-500">Grande</span>
                    <span className="text-sm font-black text-neutral-900">
                      {activeProduct.fitStats?.large ?? 5}%
                    </span>
                  </div>
                </div>

                {activeProduct.reviews && activeProduct.reviews.length > 0 ? (
                  <div className="space-y-2.5">
                    {activeProduct.reviews.map((rev, i) => (
                      <div key={i} className="p-3.5 rounded-2xl border border-neutral-100 bg-white">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-neutral-900">
                            {rev.user} <span className="font-normal text-neutral-400">· {rev.city}</span>
                          </span>
                          <span className="text-[11px] text-neutral-400">{rev.date}</span>
                        </div>
                        <p className="text-xs text-neutral-600 mt-1.5 leading-relaxed">
                          {rev.text}
                        </p>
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
                onClick={handleAddToCart}
                className="w-full py-3.5 bg-neutral-950 active:bg-neutral-800 text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                {activeProduct.price !== null && Number(activeProduct.price) > 0
                  ? `Agregar a mi pedido · ${formatCOP(activeProduct.price * detailQty)}`
                  : 'Agregar a mi pedido · Por cotizar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* PANEL DESLIZABLE DEL CARRITO ORIENTADO A WHATSAPP                    */}
      {/* ==================================================================== */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex justify-end"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="bg-white w-full sm:max-w-md h-full flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header carrito */}
            <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-base font-extrabold text-neutral-950">
                  Tu selección ({cartSummary.totalPairs})
                </h2>
                <p className="text-[11px] text-neutral-500">
                  Sin pagos en línea · Confirmas en WhatsApp
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="p-2 rounded-full bg-neutral-100 hover:bg-neutral-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Barra dinámica de progreso del descuento por compra múltiple */}
            <div className="px-5 py-3 bg-emerald-50 border-b border-emerald-100 shrink-0">
              {cartSummary.qualifyingPairs === 0 ? (
                <p className="text-xs font-semibold text-emerald-950">
                  Agrega <strong>2 pares desde $110.000</strong> y desbloquea{' '}
                  <strong>-$10.000</strong> automáticamente.
                </p>
              ) : cartSummary.qualifyingPairs === 1 ? (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-emerald-950">
                    ¡Te falta solo 1 par de $110.000+ para ahorrar $10.000!
                  </p>
                  <div className="w-full h-1.5 bg-emerald-200 rounded-full overflow-hidden">
                    <div className="w-1/2 h-full bg-emerald-600 rounded-full" />
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-xs font-extrabold text-emerald-800">
                    🎉 ¡Descuento aplicado: -{formatCOP(cartSummary.volumeDiscount)}!
                  </p>
                  <p className="text-[11px] text-emerald-700">
                    Agrega otro par de $110.000+ y ahorra{' '}
                    <strong>{formatCOP(cartSummary.volumeDiscount + PROMO_STEP_DISCOUNT)}</strong>.
                  </p>
                </div>
              )}
            </div>

            {/* Lista de pares en el carrito */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
                  <ShoppingBag className="w-10 h-10 text-neutral-300" />
                  <p className="text-sm font-bold text-neutral-900">Tu selección está vacía</p>
                  <p className="text-xs text-neutral-500 max-w-xs">
                    Explora el catálogo, elige tus pares favoritos y envíalos en un toque a WhatsApp.
                  </p>
                </div>
              ) : (
                <>
                  {cart.map((item) => (
                    <div
                      key={item.key}
                      className="flex gap-3 p-3 rounded-2xl border border-neutral-100 bg-white shadow-sm"
                    >
                      <div className="w-18 h-18 w-[72px] h-[72px] rounded-xl bg-[#F5F5F7] p-2 shrink-0 flex items-center justify-center">
                        <ProductVisual
                          silhouette={item.silhouette}
                          color={item.color}
                          alt={item.name}
                          className="w-full h-full"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs sm:text-sm font-bold text-neutral-950 truncate">
                            {item.name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => removeCartItem(item.key)}
                            className="text-neutral-400 hover:text-red-600 p-0.5"
                            aria-label="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <p className="text-xs text-neutral-500 mt-0.5">
                          {item.color.name} · Talla {item.size}
                        </p>

                        {!item.price || Number(item.price) <= 0 ? (
                          <span className="inline-block text-[10px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded mt-1">
                            Por cotizar · Valor a confirmar por WhatsApp
                          </span>
                        ) : item.price >= PROMO_MIN_PRICE ? (
                          <span className="inline-block text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded mt-1">
                            Cuenta para promo -$10.000
                          </span>
                        ) : (
                          <span className="inline-block text-[10px] text-neutral-400 mt-1">
                            Precio menor a $110.000 (no suma promo)
                          </span>
                        )}

                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="inline-flex items-center border border-neutral-200 rounded-lg">
                            <button
                              type="button"
                              onClick={() => updateCartItemQty(item.key, -1)}
                              className="px-2 py-1 hover:bg-neutral-100"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-bold">{item.qty}</span>
                            <button
                              type="button"
                              onClick={() => updateCartItemQty(item.key, 1)}
                              className="px-2 py-1 hover:bg-neutral-100"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          {item.price && Number(item.price) > 0 ? (
                            <span className="text-sm font-bold text-neutral-950">
                              {formatCOP(item.price * item.qty)}
                            </span>
                          ) : (
                            <span className="text-xs font-bold text-amber-800">
                              Por cotizar
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Cupón de reseña 2% */}
                  <div className="pt-2">
                    <label className="block text-[11px] font-bold text-neutral-500 uppercase mb-1.5">
                      ¿Tienes cupón de reseña (2% OFF)?
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Ej: RESENA2"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        className="flex-1 bg-[#F5F5F7] rounded-xl px-3 py-2 text-xs font-bold uppercase outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="px-3.5 py-2 rounded-xl bg-neutral-900 text-white text-xs font-bold"
                      >
                        Aplicar
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Desglose, Nombre completo obligatorio y Botón WhatsApp */}
            {cart.length > 0 && (
              <div className="p-5 border-t border-neutral-200 bg-white space-y-3 shrink-0">
                <div className="space-y-1.5 text-sm">
                  {cartSummary.subtotal > 0 && (
                    <div className="flex justify-between text-neutral-600">
                      <span>Subtotal confirmado</span>
                      <span>{formatCOP(cartSummary.subtotal)}</span>
                    </div>
                  )}
                  {cartSummary.unpricedPairs > 0 && (
                    <div className="flex justify-between text-amber-800 font-semibold">
                      <span>Pares por cotizar</span>
                      <span>
                        {cartSummary.unpricedPairs}{' '}
                        {cartSummary.unpricedPairs === 1 ? 'par' : 'pares'}
                      </span>
                    </div>
                  )}
                  {cartSummary.volumeDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Descuento dinámica ({cartSummary.qualifyingPairs} pares)</span>
                      <span>-{formatCOP(cartSummary.volumeDiscount)}</span>
                    </div>
                  )}
                  {cartSummary.reviewDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Cupón reseña (2%)</span>
                      <span>-{formatCOP(cartSummary.reviewDiscount)}</span>
                    </div>
                  )}

                  {cartSummary.hasUnpriced && (
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/80 text-[11px] text-amber-950 leading-relaxed">
                      Si los pares por cotizar son de <strong>$110.000 o más</strong>, se sumarán automáticamente a tu descuento por compra múltiple al confirmar en el chat.
                    </div>
                  )}

                  <div className="flex justify-between text-base font-extrabold text-neutral-950 pt-2 border-t border-neutral-100">
                    <span>Total estimado</span>
                    <span>
                      {cartSummary.hasUnpriced && cartSummary.subtotal > 0
                        ? `${formatCOP(cartSummary.total)} + por cotizar`
                        : cartSummary.hasUnpriced
                        ? 'Por cotizar en WhatsApp'
                        : formatCOP(cartSummary.total)}
                    </span>
                  </div>
                </div>

                {/* Nombre completo obligatorio */}
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                    Tu nombre completo (para registrar tu pedido) *
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Laura Sofía Martínez"
                    value={customerFullName}
                    onChange={(e) => {
                      setCustomerFullName(e.target.value);
                      if (customerNameError) setCustomerNameError(false);
                    }}
                    className={`w-full rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold outline-none border transition-colors ${
                      customerNameError
                        ? 'bg-red-50 border-red-400 text-red-950'
                        : 'bg-[#F5F5F7] border-neutral-200 focus:bg-white focus:border-neutral-950'
                    }`}
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSendToWhatsApp}
                  className="w-full py-3.5 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all active:scale-[0.99]"
                >
                  <MessageCircle className="w-5 h-5" />
                  Enviar pedido por WhatsApp
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SIMULADOR INTERACTIVO DEL FLUJO DE WHATSAPP Y COBRO                  */}
      {/* ==================================================================== */}
      {whatsappSimOpen && orderSnapshot && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setWhatsappSimOpen(false)}
        >
          <div
            className="bg-white w-full max-w-md max-h-[92vh] rounded-3xl overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabecera verde estilo WhatsApp */}
            <div className="bg-[#075E54] text-white px-5 py-3.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <BrandLogo />
                <div>
                  <h3 className="text-sm font-extrabold leading-tight">
                    {STORE_BRAND_NAME} · Agente WhatsApp
                  </h3>
                  <p className="text-[11px] text-emerald-200">
                    Pedido #{currentOrderId} · {orderSnapshot.customerName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWhatsappSimOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Conversación simulada */}
            <div className="flex-1 overflow-y-auto bg-[#ECE5DD] p-4 space-y-3">
              {/* Mensaje saliente del cliente */}
              <div className="ml-auto max-w-[90%] bg-[#DCF8C6] rounded-2xl rounded-tr-sm p-3 text-xs text-neutral-900 whitespace-pre-line shadow-sm leading-relaxed">
                {buildWhatsAppMessage(
                  currentOrderId,
                  orderSnapshot.items,
                  orderSnapshot.summary,
                  orderSnapshot.customerName
                )}
              </div>

              {/* Tarjeta visual de confirmación enviada por el agente */}
              <div className="mr-auto max-w-[92%] bg-white rounded-2xl rounded-tl-sm p-3.5 shadow-sm space-y-2.5">
                <p className="text-[11px] font-extrabold text-emerald-700 uppercase">
                  Resumen recibido en chat
                </p>

                <div className="space-y-2">
                  {orderSnapshot.items.map((item) => (
                    <div key={item.key} className="flex items-center gap-2.5 bg-[#F5F5F7] rounded-xl p-2">
                      <div className="w-11 h-11 rounded-lg bg-white p-1 shrink-0">
                        <ProductVisual
                          silhouette={item.silhouette}
                          color={item.color}
                          alt={item.name}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="text-[11px] leading-tight min-w-0 flex-1">
                        <p className="font-bold text-neutral-900 truncate">{item.name}</p>
                        <p className="text-neutral-600">
                          {item.color.name} · Talla {item.size} · x{item.qty}
                        </p>
                        <p className="font-bold text-neutral-900 mt-0.5">
                          {item.price && Number(item.price) > 0
                            ? formatCOP(item.price * item.qty)
                            : 'PRECIO POR CONFIRMAR'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-neutral-100 pt-2 text-xs space-y-0.5">
                  {orderSnapshot.summary.volumeDiscount > 0 && (
                    <p className="text-emerald-700 font-semibold">
                      Descuento aplicado: -{formatCOP(orderSnapshot.summary.volumeDiscount)}
                    </p>
                  )}
                  {orderSnapshot.summary.reviewDiscount > 0 && (
                    <p className="text-emerald-700 font-semibold">
                      Cupón reseña 2%: -{formatCOP(orderSnapshot.summary.reviewDiscount)}
                    </p>
                  )}
                  <p className="font-extrabold text-neutral-950">
                    {orderSnapshot.summary.hasUnpriced && orderSnapshot.summary.subtotal > 0
                      ? `Total parcial: ${formatCOP(orderSnapshot.summary.total)} + por cotizar`
                      : orderSnapshot.summary.hasUnpriced
                      ? 'Total: Por cotizar en WhatsApp'
                      : `Total a pagar al recibir: ${formatCOP(orderSnapshot.summary.total)}`}
                  </p>
                </div>

                <p className="mt-2.5 text-xs text-neutral-800 font-medium">
                  {orderStatus === 'pending_quote'
                    ? 'Recibimos tu selección con pares por cotizar. Nuestro agente te confirmará el precio exacto en unos minutos.'
                    : '¿Estos son los zapatos que encargaste? Confírmanos para pedirlos de inmediato.'}
                </p>

                {orderStatus === 'pending_quote' && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setWhatsappSimOpen(false);
                        setAppView('admin');
                      }}
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition-colors"
                    >
                      Ir al Panel Admin para cotizar este pedido
                    </button>
                  </div>
                )}

                {orderStatus === 'pending_confirm' && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleUpdateOrderStatus(currentOrderId, 'confirmed')}
                      className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl"
                    >
                      Sí, confirmar encargo
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateOrderStatus(currentOrderId, 'cancelled')}
                      className="py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-bold rounded-xl"
                    >
                      No, corregir
                    </button>
                  </div>
                )}

                {orderStatus === 'confirmed' && (
                  <div className="space-y-2 pt-1">
                    <p className="text-[11px] text-blue-700 font-bold">
                      ✓ Confirmado por el cliente (aún no suma a ventas).
                    </p>
                    <button
                      type="button"
                      onClick={() => handleUpdateOrderStatus(currentOrderId, 'ordered')}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl"
                    >
                      Simular: Encargar y entregar al cliente
                    </button>
                  </div>
                )}

                {orderStatus === 'ordered' && (
                  <div className="space-y-2 pt-1">
                    <p className="text-[11px] text-indigo-700 font-bold">
                      🚚 Entregado · Pendiente de cobro.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleUpdateOrderStatus(currentOrderId, 'paid')}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl"
                    >
                      Simular cobro (Actualizar ventas de la web)
                    </button>
                  </div>
                )}

                {orderStatus === 'paid' && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                    <p className="font-extrabold">✓ Cobro confirmado y venta sumada en la web</p>
                    {reviewMessageSent && (
                      <p className="text-[11px]">
                        Mensaje postventa disparado: invitación a dejar reseña por <strong>2% OFF</strong> (código <strong>{REVIEW_COUPON_CODE}</strong>).
                      </p>
                    )}
                  </div>
                )}

                {orderStatus === 'cancelled' && (
                  <p className="text-xs font-semibold text-neutral-500">
                    Pedido cancelado sin afectar las métricas de ventas.
                  </p>
                )}
              </div>
            </div>

            {/* Pie del simulador con link real a wa.me */}
            <div className="p-3.5 border-t border-neutral-200 bg-white flex items-center justify-between gap-2 shrink-0">
              <a
                href={`https://wa.me/${storeWhatsApp}?text=${encodeURIComponent(
                  buildWhatsAppMessage(
                    currentOrderId,
                    orderSnapshot.items,
                    orderSnapshot.summary,
                    orderSnapshot.customerName
                  )
                )}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Probar enlace real wa.me
              </a>
              <button
                type="button"
                onClick={() => {
                  setWhatsappSimOpen(false);
                  setAppView('admin');
                }}
                className="px-3.5 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-xs font-bold"
              >
                Ver en Admin
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL EXPLICATIVO DE LA DINÁMICA DE DESCUENTO MÚLTIPLE               */}
      {/* ==================================================================== */}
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
                Dinámica de descuento por compra múltiple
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
              Aplica automáticamente para todos los pares cuyo precio sea igual o superior a{' '}
              <strong>$110.000</strong>:
            </p>

            <div className="space-y-2 text-xs">
              {[
                { pares: '2 pares de $110.000+', ahorro: '-$ 10.000' },
                { pares: '3 pares de $110.000+', ahorro: '-$ 20.000' },
                { pares: '4 pares de $110.000+', ahorro: '-$ 30.000' },
                { pares: '5 pares o más', ahorro: '¡Sigue sumando -$10.000 por par!' }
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
              <strong>Bono por reseña (2% OFF):</strong> Al recibir y pagar tu pedido, te enviaremos un mensaje por WhatsApp. Si nos dejas tu reseña, recibes un <strong>2% de descuento</strong> en tu próxima compra.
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

      {/* ==================================================================== */}
      {/* MODAL DE GUÍA DE TALLAS                                              */}
      {/* ==================================================================== */}
      <SizeGuideModal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        initialGender={activeProduct?.gender || 'Hombre'}
        availableSizes={activeProduct ? activeProduct.sizes : null}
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

      {/* NOTIFICACIÓN TOAST */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] bg-neutral-950 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-xl border border-neutral-800 max-w-[90vw] text-center">
          {toast}
        </div>
      )}

      {/* ESTILOS PARA SCROLLBAR VISIBLE EN TOP 10 Y LIMPIEZA EN CARRUSELES */}
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .visible-scrollbar::-webkit-scrollbar {
          height: 8px;
        }
        .visible-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f3;
          border-radius: 9999px;
        }
        .visible-scrollbar::-webkit-scrollbar-thumb {
          background: #a1a1aa;
          border-radius: 9999px;
        }
        .visible-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #52525b;
        }
      `}</style>
    </div>
  );
}