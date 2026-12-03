// NEURA MARKET — datos DEMOSTRATIVOS. Reemplazar por el catálogo real (o integración ERP).
// Marcas, precios, stock y especificaciones son ficticios.
(function () {
  const categories = [
    { id: 'refrigeracion', photo: 'assets/cat-refrigeracion.jpg', pos: '45% 50%', name: 'Refrigeración', scene: 'Heladera integrada en una cocina', subs: [['heladeras', 'Heladeras'], ['freezers', 'Freezers']] },
    { id: 'lavado', photo: 'assets/hero-lavado.jpg', pos: '58% 62%', name: 'Lavado', scene: 'Lavarropas en un lavadero contemporáneo', subs: [['lavarropas', 'Lavarropas'], ['secarropas', 'Secarropas'], ['lavasecarropas', 'Lavasecarropas']] },
    { id: 'cocina', photo: 'assets/hero-cocina.jpg', pos: '36% 55%', name: 'Cocina', scene: 'Cocina y horno en un ambiente real', subs: [['cocinas', 'Cocinas'], ['microondas', 'Microondas'], ['hornos', 'Hornos eléctricos'], ['anafes', 'Anafes']] },
    { id: 'climatizacion', photo: 'assets/cat-climatizacion.jpg', pos: '58% 40%', name: 'Climatización', scene: 'Dormitorio con equipo split visible', subs: [['aires', 'Aires acondicionados'], ['ventiladores', 'Ventiladores']] },
    { id: 'televisores', photo: 'assets/cat-televisores.jpg', pos: '22% 45%', name: 'Televisores', scene: 'TV en un living', subs: [['smart-tv', 'Smart TV']] },
    { id: 'pequenos', photo: 'assets/cat-pequenos.jpg', pos: '40% 45%', name: 'Pequeños electrodomésticos', scene: 'Freidora o cafetera sobre una mesada real', subs: [['freidoras', 'Freidoras de aire'], ['licuadoras', 'Licuadoras'], ['cafeteras', 'Cafeteras'], ['planchas', 'Planchas']] },
    { id: 'hogar', photo: 'assets/cat-hogar.jpg', pos: '45% 50%', name: 'Hogar', scene: 'Aspiradora en un living luminoso', subs: [['aspiradoras', 'Aspiradoras']] },
  ];
  // filtros técnicos por rubro (solo se muestran si existen en los datos)
  const attrDefs = {
    refrigeracion: [['capacidad', 'Capacidad'], ['tipo', 'Tipo']],
    lavado: [['carga', 'Capacidad de carga'], ['tipoCarga', 'Tipo de carga'], ['funciones', 'Funciones']],
    cocina: [['tipo', 'Tipo'], ['zonas', 'Hornallas / zonas']],
    climatizacion: [['btu', 'Capacidad'], ['inverter', 'Inverter'], ['tipo', 'Tipo']],
    televisores: [['pantalla', 'Tamaño de pantalla'], ['resolucion', 'Resolución'], ['tecnologia', 'Tecnología']],
    pequenos: [['potencia', 'Potencia']],
    hogar: [['tipo', 'Tipo']],
  };
  const P = (id, brand, name, cat, sub, price, stock, shape, added, photos, attrs, dims, extra) =>
    Object.assign({ id, sku: 'NM-' + id.toUpperCase(), brand, name, cat, sub, price, stock, shape, added, photos, attrs, dims, active: true }, extra || {});
  const products = [
    P('hel390', 'Nórdika', 'Heladera No Frost 2 puertas 390 L', 'refrigeracion', 'heladeras', 4890000, 6, 'tall', '2026-11-20', 3, { capacidad: '390 L', tipo: 'No Frost', puertas: '2 puertas' }, '60 × 66 × 180 cm', { variants: ['Blanco', 'Acero'] }),
    P('hel260', 'Valle', 'Heladera Frío Húmedo 1 puerta 260 L', 'refrigeracion', 'heladeras', 2650000, 9, 'tall', '2026-10-02', 2, { capacidad: '260 L', tipo: 'Frío húmedo', puertas: '1 puerta' }, '55 × 60 × 150 cm'),
    P('sbs520', 'Kelvo', 'Heladera Side by Side 520 L', 'refrigeracion', 'heladeras', 9990000, 2, 'tall', '2026-11-28', 3, { capacidad: '520 L', tipo: 'Side by Side', puertas: '2 puertas' }, '91 × 72 × 178 cm'),
    P('frz300', 'Nórdika', 'Freezer horizontal 300 L', 'refrigeracion', 'freezers', 3350000, 4, 'square', '2026-09-14', 1, { capacidad: '300 L', tipo: 'Horizontal' }, '110 × 60 × 85 cm'),
    P('lav9', 'Ondra', 'Lavarropas carga frontal 9 kg Inverter', 'lavado', 'lavarropas', 4250000, 5, 'square', '2026-11-05', 2, { carga: '9 kg', tipoCarga: 'Frontal', funciones: 'Inverter' }, '60 × 56 × 85 cm'),
    P('lav12', 'Valle', 'Lavarropas carga superior 12 kg', 'lavado', 'lavarropas', 3190000, 7, 'square', '2026-08-22', 2, { carga: '12 kg', tipoCarga: 'Superior', funciones: 'Lavado rápido' }, '58 × 60 × 98 cm'),
    P('sec8', 'Ondra', 'Secarropas por calor 8 kg', 'lavado', 'secarropas', 2890000, 0, 'square', '2026-07-30', 1, { carga: '8 kg', tipoCarga: 'Frontal' }, '60 × 58 × 85 cm'),
    P('lsr10', 'Kelvo', 'Lavasecarropas 10 / 6 kg', 'lavado', 'lavasecarropas', 6450000, 3, 'square', '2026-11-12', 2, { carga: '10 kg', tipoCarga: 'Frontal', funciones: 'Inverter' }, '60 × 64 × 85 cm'),
    P('coc56', 'Valle', 'Cocina a gas 4 hornallas 56 cm', 'cocina', 'cocinas', 1890000, 8, 'square', '2026-10-18', 2, { tipo: 'Gas', zonas: '4' }, '56 × 60 × 85 cm', { variants: ['Blanco', 'Inoxidable'] }),
    P('mic28', 'Prisma', 'Microondas 28 L con grill', 'cocina', 'microondas', 990000, 12, 'wide', '2026-09-03', 1, { tipo: 'Eléctrico' }, '51 × 42 × 30 cm'),
    P('hor45', 'Prisma', 'Horno eléctrico 45 L', 'cocina', 'hornos', 1150000, 6, 'wide', '2026-11-25', 1, { tipo: 'Eléctrico' }, '55 × 40 × 34 cm'),
    P('ana4', 'Kelvo', 'Anafe vitrocerámico 4 zonas', 'cocina', 'anafes', 2350000, 3, 'wide', '2026-08-11', 1, { tipo: 'Eléctrico', zonas: '4' }, '59 × 52 × 6 cm'),
    P('spl12', 'Kelvo', 'Aire acondicionado split Inverter 12.000 BTU', 'climatizacion', 'aires', 4690000, 10, 'wide', '2026-11-18', 2, { btu: '12.000 BTU', inverter: 'Sí', tipo: 'Split' }, 'Unidad interior 80 × 29 × 20 cm'),
    P('spl18', 'Kelvo', 'Aire acondicionado split Inverter 18.000 BTU', 'climatizacion', 'aires', 6290000, 4, 'wide', '2026-10-09', 2, { btu: '18.000 BTU', inverter: 'Sí', tipo: 'Split' }, 'Unidad interior 96 × 32 × 22 cm'),
    P('ven18', 'Lumo', 'Ventilador de pie 18"', 'climatizacion', 'ventiladores', 390000, 20, 'tall', '2026-09-27', 1, { tipo: 'De pie' }, 'Altura regulable hasta 135 cm'),
    P('tv55', 'Prisma', 'Smart TV 55" 4K QLED', 'televisores', 'smart-tv', 4990000, 6, 'wide', '2026-11-30', 3, { pantalla: '55"', resolucion: '4K UHD', tecnologia: 'QLED' }, '123 × 71 × 8 cm (sin base)'),
    P('tv43', 'Prisma', 'Smart TV 43" Full HD', 'televisores', 'smart-tv', 2190000, 11, 'wide', '2026-08-19', 2, { pantalla: '43"', resolucion: 'Full HD', tecnologia: 'LED' }, '96 × 56 × 8 cm (sin base)'),
    P('tv65', 'Lumo', 'Smart TV 65" 4K', 'televisores', 'smart-tv', 6890000, 3, 'wide', '2026-11-08', 2, { pantalla: '65"', resolucion: '4K UHD', tecnologia: 'LED' }, '145 × 84 × 9 cm (sin base)'),
    P('tv32', 'Prisma', 'Smart TV 32" HD', 'televisores', 'smart-tv', 1290000, 14, 'wide', '2026-07-12', 1, { pantalla: '32"', resolucion: 'HD', tecnologia: 'LED' }, '73 × 43 × 8 cm (sin base)'),
    P('fre5', 'Lumo', 'Freidora de aire 5 L', 'pequenos', 'freidoras', 690000, 18, 'square', '2026-11-22', 2, { potencia: '1500 W' }, '28 × 34 × 32 cm'),
    P('lic15', 'Valle', 'Licuadora 1,5 L 700 W', 'pequenos', 'licuadoras', 340000, 22, 'tall', '2026-10-01', 1, { potencia: '700 W' }, '18 × 20 × 40 cm'),
    P('caf12', 'Ondra', 'Cafetera de goteo 1,2 L', 'pequenos', 'cafeteras', 420000, 9, 'tall', '2026-09-09', 1, { potencia: '900 W' }, '20 × 24 × 33 cm'),
    P('pla22', 'Lumo', 'Plancha a vapor 2200 W', 'pequenos', 'planchas', 260000, 15, 'square', '2026-08-05', 1, { potencia: '2200 W' }, '29 × 12 × 15 cm'),
    P('asp20', 'Ondra', 'Aspiradora sin bolsa 2000 W', 'hogar', 'aspiradoras', 890000, 7, 'square', '2026-10-27', 1, { tipo: 'De arrastre' }, '40 × 28 × 30 cm'),
    P('rob1', 'Lumo', 'Aspiradora robot con mapeo', 'hogar', 'aspiradoras', 2490000, 2, 'square', '2026-11-15', 2, { tipo: 'Robot' }, '35 × 35 × 9 cm'),
  ];
  const featured = ['hel390', 'lav9', 'tv55', 'spl12', 'coc56', 'fre5', 'sbs520', 'rob1'];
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
  const getBrands = () => {
    const prods = getProducts();
    const cfg = ls.get('admin.brands', []);
    const names = [...new Set([...cfg.map(b => b.name), ...prods.map(p => p.brand).filter(Boolean)])];
    return names.map(name => {
      const c = cfg.find(b => b.name === name) || {};
      return { name, slug: slug(name), visible: c.visible !== false, order: c.order != null ? c.order : 999,
        count: prods.filter(p => p.brand === name && p.active !== false).length };
    }).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
  };
  window.NEURA_DATA = { categories, attrDefs, products, featured, config, fmt, ls, getProducts, getBrands, slug };
})();
