# NEURA Market

Tienda online y panel administrativo, con el catálogo de **Fastrax S.A.** (fastrax.com.py):
1027 productos de informática, gamer, electrodomésticos, entretenimiento, oficina, PDV, redes y más.

🔗 **Demo:** (se completa al desplegar en Vercel)

## Qué incluye

**Tienda** (`index.html`)
- Buscador con sugerencias de productos y categorías.
- Barra de categorías con mega panel al pasar el mouse: subcategorías con conteo y productos destacados.
- Hero rotativo, grilla de categorías, novedades y vistos recientemente.
- Catálogo con filtros por categoría, subcategoría, marca, precio y atributos técnicos.
- Ficha de producto con galería, variantes, especificaciones y consulta por WhatsApp.
- Vista rápida, favoritos, carrito y checkout con datos de entrega y pago.
- Versión de escritorio y versión móvil.

**Panel administrativo** (`admin.html`)
- Resumen, productos, categorías, marcas, pedidos, clientes y configuración.
- Modo demostración sin backend: los cambios se guardan en el navegador y se reflejan en la tienda abierta en esa misma máquina. No se envía nada a ningún servidor.

## Estructura

| Archivo | Para qué |
|---|---|
| `Neura Market.dc.html` | Fuente de la tienda (se edita en el canvas de diseño) |
| `Neura Market Admin.dc.html` | Fuente del panel |
| `ProductCard.dc.html`, `ProductReveal.dc.html` | Componentes; `support.js` los carga por nombre |
| `data.js` | Catálogo: categorías, subcategorías y productos. Arriba están `COTIZACION` y `MARGEN`, que fijan el precio en guaraníes |
| `support.js`, `image-slot.js` | Runtime del canvas y el componente de imágenes |
| `assets/` | Logos, isotipos, fotos de hero y de categorías |
| `fotos/` | Fotos de producto (`prod-<id>-<n>.jpg`) |
| `build.mjs` | Arma `dist/` para publicar |

Los nombres de archivo con espacios son los del proyecto de diseño. `build.mjs` los copia a
`index.html` y `admin.html` para que las URLs publicadas queden limpias, y ajusta el enlace interno
al panel. La fuente sigue siendo el `.dc.html`.

## Correr en local

```bash
node build.mjs
npx serve dist
```

O servir la carpeta tal cual, sin build:

```bash
python -m http.server 8090
```

y abrir `http://localhost:8090/Neura%20Market.dc.html`.

## Desplegar en Vercel

El repo ya trae `vercel.json`. Al importarlo, Vercel corre `node build.mjs` y publica `dist/`.
No hay dependencias que instalar ni variables de entorno que configurar.

## Desplegar en Coolify

El repo trae un `Dockerfile` de dos etapas: Node corre `build.mjs` y nginx sirve `dist/`.

En Coolify: **+ New → Public Repository**, pegar la URL del repo, rama `main`,
Build Pack **Dockerfile**, puerto expuesto **80**. No hay variables de entorno.

## Catálogo y precios

Los datos salen del catálogo de Fastrax (tomado el 2026-12-04). El precio que ve el cliente es
`costo en USD × COTIZACION × MARGEN`, las dos constantes del principio de `data.js`
(hoy 6.450 Gs. por dólar y 35 % de margen). Cambiás una y se recalcula todo el catálogo.

El stock es el que publica Fastrax, en dos niveles: últimas unidades o disponible.

## Cuentas y pedidos (Supabase)

La tienda se conecta al Supabase propio de Neura (`api.neura.com.py`). Las tablas viven en su propio esquema, `neura_market`: `nm_perfiles`, `nm_pedidos`,
`nm_pedido_items` y `nm_admins`, con un disparador que arma el perfil al registrarse y políticas
RLS que dejan a cada cliente ver y escribir solo lo suyo. El SQL está en `sql/`, en orden.

Ese esquema está en la lista que publica PostgREST, que **se configura en la base**, no en el
`.env`: `alter role authenticator set pgrst.db_schemas = '…'` y después
`notify pgrst, 'reload config'`. No hace falta reiniciar nada.

El acceso es con **número de WhatsApp y contraseña**, sin código por SMS: el servidor tiene
`phone_autoconfirm` activado, así que la cuenta queda lista al registrarse.

`cuenta.js` es el cliente del navegador. La clave anónima que lleva es pública a propósito — así
funciona Supabase — y lo que protege los datos son las políticas RLS.

Sin sesión la tienda sigue andando igual: los datos y los pedidos quedan en el navegador, como antes.

### El panel

`admin.html` pide número y contraseña, y solo deja pasar a las cuentas que estén en `nm_admins`
(ver [`sql/02_admins.sql`](sql/02_admins.sql)). Con sesión de admin, Pedidos y Clientes salen de la
base y el cambio de estado se guarda ahí. Productos, categorías, marcas y configuración siguen
guardándose en el navegador.

Para habilitar a alguien, después de que se registre en la tienda:

```sql
insert into public.nm_admins (id, nombre)
select id, 'Nombre' from auth.users where phone = '595981123456';
```

## Fotos

Las de producto vienen del catálogo de Fastrax, convertidas a JPG de 600 px. Las de portada
(`assets/hero-gamer.jpg`, `assets/hero-informatica.jpg`) son de [Pexels](https://www.pexels.com),
de uso libre. El detalle está en `fotos/_creditos.json`.
