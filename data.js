// NEURA MARKET — catálogo publicado desde el ERP (Inventario → "Publicar en web").
// Los productos llegan de neura_market.nm_catalogo; acá solo viven categorías, config y helpers.
(function () {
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
  const attrDefs = {};   // los filtros técnicos por rubro se arman cuando el catálogo traiga fichas
  const products = [];
  const featured = [];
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
  // aplica cambios hechos desde el panel (demo: solo este navegador)
  const getProducts = () => {
    const ov = ls.get('admin.products', {});
    const created = ls.get('admin.created', []);
    return products.concat(created).map(p => Object.assign({}, p, ov[p.id] || {}));
  };
  // overrides del panel (demo, solo este navegador)
  const cfgOv = ls.get('admin.config', null); if (cfgOv) Object.assign(config, cfgOv);
  const featOv = ls.get('admin.featured', null); if (featOv) featured.splice(0, featured.length, ...featOv);
  const catOv = ls.get('admin.categories', null); if (catOv) { const base = Object.fromEntries(categories.map(c => [c.id, c])); categories.splice(0, categories.length, ...catOv.map(c => Object.assign({ photo: (base[c.id] || {}).photo, pos: (base[c.id] || {}).pos }, c))); }
  // Marcas: se derivan del campo `brand` de los productos (única fuente). El panel solo guarda orden, visibilidad y marcas nuevas.
  const slug = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  // Marcas con logo en assets/marcas/<slug>.png
  const LOGOS = new Set(['acer','adecom','amp','asus','asustor','atrian','benq','brady','dell','epson','fayser','ftx','fujikura','gigabyte','hikvision','hp','igloo','intel','jvc','kingston','kitchenaid','klip','lanpro','lenovo','lg','microsoft','msi','multilaser','optoma','sental-paraguay','transition','xiaomi','xtech']);
  const getBrands = () => {
    const prods = getProducts();
    const cfg = ls.get('admin.brands', []);
    const names = [...new Set([...cfg.map(b => b.name), ...prods.map(p => p.brand).filter(Boolean)])];
    return names.map(name => {
      const c = cfg.find(b => b.name === name) || {};
      const sl = slug(name);
      return { name, slug: sl, logo: LOGOS.has(sl) ? 'assets/marcas/' + sl + '.png' : null,
        visible: c.visible !== false, order: c.order != null ? c.order : 999,
        count: prods.filter(p => p.brand === name && p.active !== false).length };
    }).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
  };
  // Productos publicados desde el ERP (Inventario → "Publicar en web") se suman arriba del
  // catálogo local. Si Supabase tarda o falla, el sitio arranca igual con el catálogo local.
  const URL_SUPABASE = 'https://api.neura.com.py';
  const CLAVE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzc0MTAxNDYxLCJleHAiOjE5MzE3ODE0NjF9.7_wAph8IolPMXtgfpezSwS5XR62IdD__qhqCywLDp3Q';
  const ESPERA_MAX_MS = 3000;
  // image-slot.js resuelve fotos/prod-<id>-<n>.jpg contra este mapa (URLs reales del ERP).
  window.NEURA_FOTOS = window.NEURA_FOTOS || {};

  async function cargarPublicados() {
    // La API devuelve hasta 1000 filas por consulta: se pide en páginas (orden estable por id).
    const POR_PAGINA = 1000;
    const filas = [];
    for (let desde = 0; desde < 20000; desde += POR_PAGINA) {
      const res = await fetch(URL_SUPABASE + '/rest/v1/nm_catalogo?select=*&order=added.desc,id.asc&offset=' + desde + '&limit=' + POR_PAGINA, {
        headers: { apikey: CLAVE_ANON, Authorization: 'Bearer ' + CLAVE_ANON, 'Accept-Profile': 'neura_market' },
      });
      if (!res.ok) throw new Error('nm_catalogo HTTP ' + res.status);
      const pagina = await res.json();
      if (!Array.isArray(pagina)) break;
      filas.push(...pagina);
      if (pagina.length < POR_PAGINA) break;
    }
    const nuevos = [];
    const destacados = [];
    for (const r of Array.isArray(filas) ? filas : []) {
      const id = String(r.id);
      const galeria = (Array.isArray(r.galeria) ? r.galeria : []).slice().sort((a, b) => (a.orden || 0) - (b.orden || 0));
      const fotos = [r.portada].concat(galeria.map(g => g && g.url)).filter(Boolean);
      if (fotos.length) window.NEURA_FOTOS[id] = fotos;
      nuevos.push({
        id, sku: r.sku || '', brand: r.brand || '', name: r.name || '', cat: r.cat || '', sub: r.sub || '',
        price: Number(r.price) || 0, stock: Number(r.stock) || 0, shape: 'square',
        added: r.added ? String(r.added).slice(0, 10) : null, photos: Math.max(fotos.length, 1),
        attrs: {}, dims: null, active: r.active !== false, foto: fotos.length > 0,
        descripcion: r.descripcion || '', slug: r.slug || null,
        deliveryRapido: r.delivery_rapido === true,
      });
      if (r.destacado) destacados.push(id);
    }
    const yaEstan = new Set(products.map(p => p.id));
    products.unshift(...nuevos.filter(p => !yaEstan.has(p.id)));
    if (!featOv) featured.unshift(...destacados.filter(id => !featured.includes(id)));
  }

  let publicado = false;
  const publicar = () => {
    if (publicado) return;
    publicado = true;
    window.NEURA_DATA = { categories, attrDefs, products, featured, config, fmt, ls, getProducts, getBrands, slug };
  };
  // Categorías de Inventario → Categorías web (ERP). Si fallan, quedan las de arriba.
  async function cargarCategorias() {
    const res = await fetch(URL_SUPABASE + '/rest/v1/nm_categorias?select=*&order=orden.asc,name.asc', {
      headers: { apikey: CLAVE_ANON, Authorization: 'Bearer ' + CLAVE_ANON, 'Accept-Profile': 'neura_market' },
    });
    if (!res.ok) throw new Error('nm_categorias HTTP ' + res.status);
    const filas = await res.json();
    if (!Array.isArray(filas) || !filas.length) return;
    categories.splice(0, categories.length, ...filas.map(r => ({
      id: String(r.id), name: r.name || '', scene: r.name || '', photo: r.photo || null, pos: r.pos || '50% 50%',
      home: r.home === true, subs: (Array.isArray(r.subs) ? r.subs : []).map(x => [String(x[0]), String(x[1])]),
    })));
  }

  Promise.all([
    cargarPublicados().catch(e => console.warn('[neura-market] catálogo del ERP no disponible:', e)),
    cargarCategorias().catch(e => console.warn('[neura-market] categorías del ERP no disponibles:', e)),
  ]).then(publicar);
  setTimeout(publicar, ESPERA_MAX_MS);
})();
