// NEURA Market — cuentas y pedidos contra Supabase (api.neura.com.py).
// La clave anónima es pública a propósito: lo que protege los datos son las
// políticas RLS de la base, que solo dejan ver y escribir lo propio.
(function () {
  const URL_SUPABASE = 'https://api.neura.com.py';
  const CLAVE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzc0MTAxNDYxLCJleHAiOjE5MzE3ODE0NjF9.7_wAph8IolPMXtgfpezSwS5XR62IdD__qhqCywLDp3Q';
  const CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';

  // 0981 123 456 -> +595981123456 (formato que pide Supabase)
  const aE164 = (wa) => {
    let d = String(wa || '').replace(/\D/g, '');
    if (!d) return '';
    if (d.startsWith('595')) return '+' + d;
    return '+595' + d.replace(/^0+/, '');
  };

  const estado = {
    listo: false, error: null, cliente: null,
    sesion: null, perfil: null, pedidos: null,
  };
  const oyentes = new Set();
  const avisar = () => oyentes.forEach(fn => { try { fn(estado); } catch (e) {} });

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

  async function arrancar() {
    try {
      const sdk = await cargarSdk();
      estado.cliente = sdk.createClient(URL_SUPABASE, CLAVE_ANON, {
        db: { schema: 'neura_market' },
        auth: { persistSession: true, autoRefreshToken: true, storageKey: 'nm.auth' },
      });
      const { data } = await estado.cliente.auth.getSession();
      estado.sesion = data && data.session ? data.session.user : null;
      estado.cliente.auth.onAuthStateChange((_e, ses) => {
        estado.sesion = ses ? ses.user : null;
        estado.perfil = null; estado.pedidos = null;
        avisar();
        if (estado.sesion) { traerPerfil(); traerPedidos(); }
      });
      estado.listo = true;
      avisar();
      if (estado.sesion) { traerPerfil(); traerPedidos(); }
    } catch (e) {
      estado.error = e.message || String(e);
      estado.listo = true;
      avisar();
    }
  }

  async function traerPerfil() {
    if (!estado.cliente || !estado.sesion) return null;
    const { data, error } = await estado.cliente
      .from('nm_perfiles').select('*').eq('id', estado.sesion.id).maybeSingle();
    if (!error) { estado.perfil = data || {}; avisar(); }
    return estado.perfil;
  }

  async function traerPedidos() {
    if (!estado.cliente || !estado.sesion) return [];
    const { data, error } = await estado.cliente
      .from('nm_pedidos')
      .select('id, codigo, estado, total, modo, ciudad, zona, dir, obs, pago, cliente, creado, nm_pedido_items(producto, nombre, marca, variante, precio, cantidad)')
      .order('creado', { ascending: false });
    if (!error) { estado.pedidos = data || []; avisar(); }
    return estado.pedidos;
  }

  async function registrar({ wa, clave, nombre, apellido }) {
    if (!estado.cliente) throw new Error('La cuenta no está disponible en este momento.');
    const phone = aE164(wa);
    if (phone.length < 12) throw new Error('Revisá el número de WhatsApp.');
    if (!clave || clave.length < 6) throw new Error('La contraseña necesita al menos 6 caracteres.');
    const { error } = await estado.cliente.auth.signUp({
      phone, password: clave,
      options: { data: { nombre: nombre || '', apellido: apellido || '', wa: phone } },
    });
    if (error) throw new Error(traducir(error.message));
    // el registro deja la sesión abierta porque el servidor tiene phone_autoconfirm
    return true;
  }

  async function entrar({ wa, clave }) {
    if (!estado.cliente) throw new Error('La cuenta no está disponible en este momento.');
    const { error } = await estado.cliente.auth.signInWithPassword({ phone: aE164(wa), password: clave });
    if (error) throw new Error(traducir(error.message));
    return true;
  }

  async function salir() {
    if (estado.cliente) await estado.cliente.auth.signOut();
    estado.sesion = null; estado.perfil = null; estado.pedidos = null;
    avisar();
  }

  async function guardarPerfil(p) {
    if (!estado.cliente || !estado.sesion) return false;
    const fila = {
      id: estado.sesion.id,
      nombre: p.nombre || null, apellido: p.apellido || null, wa: p.wa || null,
      ciudad: p.ciudad || null, zona: p.zona || null, dir: p.dir || null,
      actualizado: new Date().toISOString(),
    };
    const { error } = await estado.cliente.from('nm_perfiles').upsert(fila);
    if (error) throw new Error(error.message);
    estado.perfil = fila; avisar();
    return true;
  }

  // Guarda el pedido en la base. Si no hay sesión devuelve false y la tienda
  // sigue como siempre (WhatsApp + copia en el navegador).
  async function guardarPedido(ped) {
    if (!estado.cliente || !estado.sesion) return false;
    const { data, error } = await estado.cliente.from('nm_pedidos').insert({
      codigo: ped.id, usuario: estado.sesion.id, estado: ped.status || 'Pendiente de confirmación',
      total: Math.round(ped.total || 0), modo: ped.modo || null, ciudad: ped.ciudad || null,
      zona: ped.zona || null, dir: ped.dir || null, obs: ped.obs || null, pago: ped.pago || null,
      cliente: ped.customer || {},
    }).select('id').single();
    if (error) throw new Error(error.message);
    const items = (ped.items || []).map(i => ({
      pedido: data.id, producto: String(i.id), nombre: i.name, marca: i.brand || null,
      variante: i.variant || null, precio: Math.round(i.price || 0), cantidad: i.qty || 1,
    }));
    if (items.length) {
      const r = await estado.cliente.from('nm_pedido_items').insert(items);
      if (r.error) throw new Error(r.error.message);
    }
    traerPedidos();
    return true;
  }

  // ---- panel administrativo ----
  async function soyAdmin() {
    if (!estado.cliente || !estado.sesion) return false;
    const { data, error } = await estado.cliente
      .from('nm_admins').select('id').eq('id', estado.sesion.id).maybeSingle();
    if (error) return false;
    return !!data;
  }

  async function pedidosTodos() {
    if (!estado.cliente || !estado.sesion) return [];
    const { data, error } = await estado.cliente
      .from('nm_pedidos')
      .select('id, codigo, estado, total, modo, ciudad, zona, dir, obs, pago, cliente, creado, nm_pedido_items(producto, nombre, marca, variante, precio, cantidad)')
      .order('creado', { ascending: false });
    if (error) throw new Error(error.message);
    return data || [];
  }

  async function cambiarEstado(id, estadoNuevo) {
    if (!estado.cliente) throw new Error('Sin conexión');
    const { error } = await estado.cliente.from('nm_pedidos').update({ estado: estadoNuevo }).eq('id', id);
    if (error) throw new Error(error.message);
    return true;
  }

  async function clientesTodos() {
    if (!estado.cliente || !estado.sesion) return [];
    const { data, error } = await estado.cliente
      .from('nm_perfiles').select('*').order('creado', { ascending: false });
    if (error) throw new Error(error.message);
    return data || [];
  }

  function traducir(msg) {
    const m = String(msg || '').toLowerCase();
    if (m.includes('invalid login')) return 'El número o la contraseña no coinciden.';
    if (m.includes('already registered') || m.includes('already been registered')) return 'Ese número ya tiene cuenta. Probá iniciar sesión.';
    if (m.includes('password')) return 'La contraseña necesita al menos 6 caracteres.';
    if (m.includes('phone')) return 'Revisá el número de WhatsApp.';
    return 'No pudimos completar la operación. Probá de nuevo en un momento.';
  }

  window.NEURA_CUENTA = {
    estado, aE164,
    suscribir(fn) { oyentes.add(fn); fn(estado); return () => oyentes.delete(fn); },
    registrar, entrar, salir, guardarPerfil, guardarPedido, traerPedidos, traerPerfil,
    soyAdmin, pedidosTodos, cambiarEstado, clientesTodos,
  };
  arrancar();
})();
