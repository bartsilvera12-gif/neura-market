# NEURA Market

Prototipo navegable de tienda de electrodomésticos: la tienda pública y su panel administrativo.
Productos, marcas, precios y stock son **demostrativos**.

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
| `data.js` | Catálogo demostrativo: categorías, productos, atributos |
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

## Fotos

Las fotos de producto y la de la franja editorial son de [Pexels](https://www.pexels.com), de uso
libre. En `fotos/_creditos.json` está el enlace a la foto original de cada archivo.
