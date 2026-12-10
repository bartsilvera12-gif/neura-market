// NEURA MARKET — catálogo leído en vivo desde Supabase (vista neura_market.nm_catalogo).
// El ERP publica cada producto marcándolo como "publicar en web" en Inventario, y el
// sitio lo recoge en el próximo refresh. La clave anónima es pública: lo que protege
// los datos son las RLS/vista en la base.
(function () {
  const URL_SUPABASE = 'https://api.neura.com.py';
  const CLAVE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzc0MTAxNDYxLCJleHAiOjE5MzE3ODE0NjF9.7_wAph8IolPMXtgfpezSwS5XR62IdD__qhqCywLDp3Q';
  const CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';

  // ── Catálogo estático: categorías, filtros y fotos ya descargadas ──────────
  // Las categorías (y sus subcategorías) no cambian con la frecuencia del catálogo,
  // así que viven en código. Si mañana se vuelven dinámicas, mover a Supabase.
  const categories = [
    { id: 'electrodomesticos', photo: 'assets/cat-electrodomesticos.jpg', pos: '40% 45%', name: 'Electrodomésticos', scene: 'Electrodomésticos', home: true, subs: [['cocina', 'Cocina'], ['hogar', 'Hogar'], ['electrodomesticos-varios', 'Otros de Electrodomésticos'], ['belleza', 'Belleza'], ['climatizacion-residencial', 'Climatización Residencial']] },
    { id: 'informatica', photo: 'assets/cat-informatica.jpg', pos: '35% 55%', name: 'Informática', scene: 'Informática', home: true, subs: [['placa-madre', 'Placa Madre'], ['placa-de-video', 'Placa de Video'], ['notebooks', 'Notebooks'], ['informatica-varios', 'Otros de Informática'], ['cooler-para-pc', 'Cooler para PC'], ['ssd', 'SSD'], ['pendrives', 'Pendrives'], ['aio-computadoras-y-mini-computadoras', 'AIO, Computadoras y Mini Computadoras'], ['memoria-ram', 'Memoria RAM'], ['upsno-break', 'UPS/No Break'], ['fuente-de-alimentacion', 'Fuente de Alimentación'], ['gabinete', 'Gabinete'], ['memoria-micro-sd', 'Memoria micro SD'], ['nasalmacenamiento-en-red', 'NAS/Almacenamiento en Red'], ['pasta-termica', 'Pasta Termica'], ['cpuprocesador', 'CPU/Procesador'], ['memoria-ram-para-notebook', 'Memoria RAM para Notebook'], ['monitores', 'Monitores'], ['software', 'Software'], ['mineria', 'Mineria'], ['monitores-signage', 'Monitores Signage']] },
    { id: 'gamer', photo: 'assets/cat-gamer.jpg', pos: '45% 50%', name: 'Gamer', scene: 'Gamer', home: true, subs: [['placa-madre-gamer', 'Placa Madre Gamer'], ['notebook-gamer', 'Notebook Gamer'], ['monitores-gamer', 'Monitores Gamer'], ['gabinete-gamer', 'Gabinete Gamer'], ['memoria-ram-gamer', 'Memoria RAM Gamer']] },
    { id: 'entretenimiento', photo: 'assets/cat-entretenimiento.jpg', pos: '22% 45%', name: 'Entretenimiento', scene: 'Entretenimiento', home: true, subs: [['televisores', 'Televisores'], ['proyectores', 'Proyectores'], ['parlantes', 'Parlantes'], ['barra-de-sonido', 'Barra de Sonido'], ['pantalla-para-proyector', 'Pantalla para proyector']] },
    { id: 'accesorios', photo: 'assets/cat-accesorios.jpg', pos: '50% 55%', name: 'Accesorios', scene: 'Accesorios', home: true, subs: [['mouse-pad', 'Mouse pad'], ['fundas-para-notebooks', 'Fundas para notebooks'], ['bolsos', 'Bolsos'], ['mochilas', 'Mochilas'], ['auriculares', 'Auriculares'], ['soporte-para-monitor', 'Soporte para Monitor'], ['soporte-para-tv', 'Soporte para TV'], ['mouse-wireless', 'Mouse Wireless'], ['mouse-usb', 'Mouse USB'], ['combo-teclado-y-mouse', 'Combo Teclado y Mouse'], ['teclados-wireless', 'Teclados Wireless'], ['teclados-usb', 'Teclados Usb'], ['cargadores', 'Cargadores'], ['maletas', 'Maletas'], ['cables-y-conectores', 'Cables y Conectores'], ['soporte-para-proyector', 'Soporte para Proyector']] },
    { id: 'oficina', photo: 'assets/cat-oficina-impresora.jpg', pos: '32% 42%', name: 'Oficina', scene: 'Oficina', home: true, subs: [['impresora-a-tinta', 'Impresora a Tinta'], ['toners', 'Toners'], ['tintas', 'Tintas'], ['escritorio-papeleria', 'Escritorio & Papeleria'], ['oficina-varios', 'Otros de Oficina'], ['cintas', 'Cintas']] },
    { id: 'pdv', photo: null, pos: '50% 50%', name: 'Punto de venta', scene: 'Punto de venta', subs: [['impresoras-de-ticket', 'Impresoras de Ticket'], ['lectores', 'Lectores'], ['miscelaneo', 'Misceláneo'], ['impresoras-de-etiqueta', 'Impresoras de Etiqueta'], ['cinta-ribbon', 'Cinta Ribbon'], ['papel-termico-pdv', 'Papel Térmico PDV'], ['pos', 'POS'], ['caja-de-dinero', 'Caja de Dinero']] },
    { id: 'network', photo: null, pos: '50% 50%', name: 'Redes', scene: 'Redes', subs: [['cableado-estructurado-utp', 'Cableado Estructurado - UTP'], ['router-wifi', 'Router WiFi'], ['seguridad-industrial', 'Seguridad industrial'], ['fibra-optica', 'Fibra Óptica'], ['herramienta', 'Herramienta'], ['network-varios', 'Otros de Redes'], ['switch', 'Switch']] },
    { id: 'tablets', photo: null, pos: '50% 50%', name: 'Tablets', scene: 'Tablets', subs: [['tablets', 'Tablets']] },
    { id: 'relojes-inteligentes', photo: null, pos: '50% 50%', name: 'Relojes inteligentes', scene: 'Relojes inteligentes', subs: [['relojes-inteligentes', 'Relojes inteligentes']] },
    { id: 'herramientas', photo: null, pos: '50% 50%', name: 'Herramientas', scene: 'Herramientas', subs: [['kit-de-herramientas', 'Kit de Herramientas']] },
    { id: 'deporte-aire-libre', photo: null, pos: '50% 50%', name: 'Deporte y aire libre', scene: 'Deporte y aire libre', subs: [['conservadoras', 'Conservadoras'], ['botellas', 'Botellas'], ['mochilas-y-bolsos-termicos', 'Mochilas y Bolsos Termicos'], ['vasos', 'Vasos']] },
    { id: 'combos', photo: null, pos: '50% 50%', name: 'Combos', scene: 'Combos', subs: [['combos-regalo', 'Combos Regalo'], ['combo-mayorista', 'Combo Mayorista']] },
  ];
  const attrDefs = {}; // los filtros técnicos por rubro se arman cuando el catálogo traiga fichas

  const config = {
    whatsapp: null,            // número de WhatsApp comercial — a configurar
    orderMode: 'whatsapp',     // 'whatsapp' (sujeto a confirmación) | 'backend'
    delivery: null,            // condiciones de entrega — a configurar
    pickup: null,              // dirección de retiro — a configurar
    payments: [
      { id: 'transferencia', label: 'Transferencia bancaria', enabled: false },
      { id: 'qr', label: 'Pago con QR', enabled: false },
      { id: 'pasarela', label: 'Pasarela de pagos', enabled: false, note: 'Requiere integración' },
    ],
  };
  const fmt = n => 'Gs. ' + Math.round(n).toLocaleString('es-PY').replace(/,/g, '.');
  const ls = {
    get(k, d) { try { const v = localStorage.getItem('nm.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('nm.' + k, JSON.stringify(v)); } catch (e) {} },
  };
  const slug = t => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  // Marcas con logo en assets/marcas/<slug>.png — se mantienen hardcoded.
  const LOGOS = new Set(['acer', 'adecom', 'amp', 'asus', 'asustor', 'atrian', 'benq', 'brady', 'dell', 'epson', 'fayser', 'ftx', 'fujikura', 'gigabyte', 'hikvision', 'hp', 'igloo', 'intel', 'jvc', 'kingston', 'kitchenaid', 'klip', 'lanpro', 'lenovo', 'lg', 'microsoft', 'msi', 'multilaser', 'optoma', 'sental-paraguay', 'transition', 'xiaomi', 'xtech']);

  // ── Carga del SDK de Supabase (reutiliza el que cuenta.js pueda haber cargado) ──
  function cargarSdk() {
    return new Promise((ok, falla) => {
      if (window.supabase && window.supabase.createClient) return ok(window.supabase);
      const s = document.createElement('script');
      s.src = CDN;
      s.onload = () => ok(window.supabase);
      s.onerror = () => falla(new Error('No se pudo cargar el SDK de Supabase'));
      document.head.appendChild(s);
    });
  }

  // Mapeo fila de `neura_market.nm_catalogo` → objeto que consume el front.
  // El shape calza con el que usaba el catálogo hardcoded (id, sku, brand,
  // name, cat, sub, price, stock, photos, added, foto, active, attrs, dims).
  function filaAProducto(r) {
    const portada = r.portada || '';
    const galeria = Array.isArray(r.galeria) ? r.galeria : [];
    const fotos = [portada].concat(galeria.map(g => g && g.url).filter(Boolean)).filter(Boolean);
    return {
      id: String(r.id),
      sku: r.sku || '',
      brand: r.brand || '',
      name: r.name || '',
      cat: r.cat || '',
      sub: r.sub || '',
      price: Number(r.price) || 0,
      stock: Number(r.stock) || 0,
      shape: 'square',
      added: r.added || null,
      photos: fotos.length,   // cantidad de fotos (lo que el front usaba para el slider)
      fotosUrls: fotos,       // nuevo: URLs reales para renderizar
      portada: portada || null,
      descripcion: r.descripcion || '',
      slug: r.slug || null,
      unidad_medida: r.unidad_medida || null,
      attrs: {},
      dims: null,
      foto: !!portada,
      active: r.active !== false,
    };
  }

  // Estado interno — se publica como window.NEURA_DATA cuando arranca.
  let productosCargados = [];
  let destacadosIds = [];
  let errorCarga = null;

  function construirApi() {
    // Overrides del panel admin (demo, solo este navegador) — se siguen respetando.
    const cfgOv = ls.get('admin.config', null); if (cfgOv) Object.assign(config, cfgOv);
    const featOv = ls.get('admin.featured', null);
    const featured = featOv ? featOv.slice() : destacadosIds.slice();
    const catOv = ls.get('admin.categories', null);
    if (catOv) {
      const base = Object.fromEntries(categories.map(c => [c.id, c]));
      categories.splice(0, categories.length, ...catOv.map(c => Object.assign({ photo: (base[c.id] || {}).photo, pos: (base[c.id] || {}).pos }, c)));
    }
    const getProducts = () => {
      const ov = ls.get('admin.products', {});
      const created = ls.get('admin.created', []);
      return productosCargados.concat(created).map(p => Object.assign({}, p, ov[p.id] || {}));
    };
    const getBrands = () => {
      const prods = getProducts();
      const cfg = ls.get('admin.brands', []);
      const names = [...new Set([...cfg.map(b => b.name), ...prods.map(p => p.brand).filter(Boolean)])];
      return names.map(name => {
        const c = cfg.find(b => b.name === name) || {};
        const sl = slug(name);
        return {
          name, slug: sl, logo: LOGOS.has(sl) ? 'assets/marcas/' + sl + '.png' : null,
          visible: c.visible !== false, order: c.order != null ? c.order : 999,
          count: prods.filter(p => p.brand === name && p.active !== false).length,
        };
      }).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
    };
    window.NEURA_DATA = {
      categories, attrDefs, products: productosCargados, featured, config,
      fmt, ls, getProducts, getBrands, slug,
      error: errorCarga,
      recargar: cargarCatalogo,  // útil para refrescos manuales desde el admin.
    };
    // Aviso opcional por si alguien escucha.
    window.dispatchEvent(new CustomEvent('neura:catalogo', { detail: { count: productosCargados.length, error: errorCarga } }));
  }

  async function cargarCatalogo() {
    try {
      const sdk = await cargarSdk();
      const cliente = sdk.createClient(URL_SUPABASE, CLAVE_ANON, {
        db: { schema: 'neura_market' },
      });
      const { data, error } = await cliente
        .from('nm_catalogo')
        .select('id, sku, brand, name, descripcion, cat, sub, price, stock, destacado, portada, galeria, slug, unidad_medida, added, active')
        .order('added', { ascending: false })
        .limit(5000);
      if (error) throw error;
      const filas = Array.isArray(data) ? data : [];
      productosCargados = filas.map(filaAProducto);
      destacadosIds = filas.filter(r => r.destacado).map(r => String(r.id));
      errorCarga = null;
    } catch (e) {
      errorCarga = e && e.message ? e.message : String(e);
      // No pisamos los productos ya cargados (si los había en un refresh anterior).
    }
    construirApi();
    return productosCargados.length;
  }

  // Arranque inmediato. El index.html hace poll `boot()` cada 40ms hasta que
  // window.NEURA_DATA aparezca, así que el flujo actual no se rompe.
  cargarCatalogo();
})();
