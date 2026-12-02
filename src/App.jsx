import React, { useState, useEffect, useRef, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from './lib/supabase.js';
import { DEFAULT_SETTINGS } from './lib/helpers.js';
import Storefront from './components/Storefront.jsx';
import AdminPanel from './components/AdminPanel.jsx';

function isAdminPath(pathname = '') {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export default function App() {
  const [pathname, setPathname] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const isAdmin = isAdminPath(pathname);

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3400);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const navigate = useCallback((nextPath) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
      setPathname(nextPath);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  const loadSettings = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const { data, error } = await supabase
        .from('store_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle();
      if (!error && data) {
        setSettings({ ...DEFAULT_SETTINGS, ...data });
      }
    } catch {
      // Mantiene DEFAULT_SETTINGS si aún no existe o sin conexión
    }
  }, []);

  const loadProducts = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoadingProducts(false);
      return;
    }
    setLoadingProducts(true);
    try {
      let query = supabase
        .from('products')
        .select('*')
        .order('sold_count', { ascending: false });

      if (!isAdmin) {
        query = query.eq('published', true);
      }

      const { data, error } = await query;
      if (error) throw error;
      setProducts(Array.isArray(data) ? data : []);
    } catch {
      if (isAdmin) {
        showToast('No se pudo cargar el catálogo desde Supabase');
      }
    } finally {
      setLoadingProducts(false);
    }
  }, [isAdmin, showToast]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return (
    <>
      {isAdmin ? (
        <AdminPanel
          products={products}
          setProducts={setProducts}
          settings={settings}
          onSettingsUpdated={(updated) =>
            setSettings({ ...DEFAULT_SETTINGS, ...updated })
          }
          onReloadProducts={loadProducts}
          onBackToStore={() => navigate('/')}
          showToast={showToast}
        />
      ) : (
        <Storefront
          products={products}
          loadingProducts={loadingProducts}
          settings={settings}
          showToast={showToast}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] bg-neutral-950 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-xl border border-neutral-800 max-w-[90vw] text-center"
        >
          {toast}
        </div>
      )}
    </>
  );
}
