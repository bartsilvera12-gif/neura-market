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

  const correoOk = c => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(c || '').trim());

  async function registrar({ correo, clave, nombre, apellido }) {
    if (!estado.cliente) throw new Error('La cuenta no está disponible en este momento.');
    const email = String(correo || '').trim().toLowerCase();
    if (!correoOk(email)) throw new Error('Revisá el correo.');
    if (!clave || clave.length < 6) throw new Error('La contraseña necesita al menos 6 caracteres.');
    const { error } = await estado.cliente.auth.signUp({
      email, password: clave,
      options: { data: { nombre: nombre || '', apellido: apellido || '' } },
    });
    if (error) throw new Error(traducir(error.message));
    // el registro deja la sesión abierta porque el servidor tiene mailer_autoconfirm
    return true;
  }

  async function entrar({ correo, clave }) {
    if (!estado.cliente) throw new Error('La cuenta no está disponible en este momento.');
    const email = String(correo || '').trim().toLowerCase();
    if (!correoOk(email)) throw new Error('Revisá el correo.');
    const { error } = await estado.cliente.auth.signInWithPassword({ email, password: clave });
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
      correo: p.correo || (estado.sesion && estado.sesion.email) || null,
      ciudad: p.ciudad || null, zona: p.zona || null, dir: p.dir || null,
      actualizado: new Date().toISOString(),
    };
    const { error } = await estado.cliente.from('nm_perfiles').upsert(fila);
    if (error) throw new Error(error.message);
    estado.perfil = fila; avisar();
    return true;
  }

  // Registra el pedido con la función crear_pedido (con o sin cuenta). El servidor
  // recalcula precios y costo de envío, aplica el anti-spam y lo deja en la bandeja de
  // pedidos del sistema. Devuelve { codigo, numero, total, costo_envio, fecha_entrega }.
  // Los rechazos del servidor (producto no disponible, datos faltantes, demasiados
  // pedidos) vuelven con err.validacion = true para mostrarlos en el checkout.
  async function guardarPedido(ped) {
    const c = ped.customer || {};
    const p = {
      codigo: ped.id || ped.code || null,
      nombre: c.nombre || '', apellido: c.apellido || '', telefono: c.wa || '', email: c.email || null,
      modo: ped.modo || 'retiro', direccion: ped.dir || null, ciudad: ped.ciudad || null, zona: ped.zona || null,
      zona_id: ped.zonaId || null, referencia: ped.referencia || null, observaciones: ped.obs || null, pago: ped.pago || null,
      items: (ped.items || []).map(i => ({ id: String(i.id), cantidad: i.qty || 1, variante: i.variant || null })),
    };
    let data, error;
    if (estado.cliente) {
      ({ data, error } = await estado.cliente.rpc('crear_pedido', { p }));
    } else {
      // El SDK todavía no cargó (o falló): REST directo como invitado.
      const r = await fetch(URL_SUPABASE + '/rest/v1/rpc/crear_pedido', {
        method: 'POST',
        headers: { apikey: CLAVE_ANON, Authorization: 'Bearer ' + CLAVE_ANON, 'Content-Type': 'application/json', 'Content-Profile': 'neura_market' },
        body: JSON.stringify({ p }),
      });
      const j = await r.json().catch(() => null);
      if (r.ok) data = j; else error = j || { message: 'Error ' + r.status };
    }
    if (error) {
      const e = new Error(error.message || 'No se pudo registrar el pedido.');
      e.validacion = error.code === 'P0001';
      throw e;
    }
    if (estado.sesion) traerPedidos();
    return data;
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
    if (m.includes('invalid login')) return 'El correo o la contraseña no coinciden.';
    if (m.includes('already registered') || m.includes('already been registered') || m.includes('user already')) return 'Ese correo ya tiene cuenta. Probá iniciar sesión.';
    if (m.includes('password')) return 'La contraseña necesita al menos 6 caracteres.';
    if (m.includes('email')) return 'Revisá el correo.';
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
