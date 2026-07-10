# GongTime · Banco de pruebas Cloudflare Pages

Repo mínimo para validar la arquitectura **web estática + Pages Functions + APIs externas**
antes de migrar gongtime.es fuera de WordPress.

## Qué incluye

| Ruta | Qué demuestra |
|---|---|
| `public/index.html` | Web estática servida desde la CDN (gratis e ilimitada) |
| `functions/api/edge.js` | `GET /api/edge` — código ejecutándose en el edge de Cloudflare |
| `functions/api/cambio.js` | `GET /api/cambio?divisa=USD` — petición server-to-server a una API externa (BCE) |
| `functions/api/contacto.js` | `POST /api/contacto` — POST con variable de entorno, reenvío opcional a n8n |

La convención de Cloudflare es simple: **todo lo que hay en `functions/` se convierte
automáticamente en endpoints**, con la ruta calcada a la estructura de carpetas.
No hay servidor, no hay framework, no hay build.

## Desplegar (5 minutos)

1. **Sube este proyecto a un repo de GitHub** (público o privado, da igual):
   ```bash
   git init
   git add .
   git commit -m "Prueba Cloudflare Pages"
   git remote add origin git@github.com:TU-USUARIO/gongtime-cf-test.git
   git push -u origin main
   ```

2. **En el dashboard de Cloudflare** → *Workers & Pages* → *Create* → *Pages* →
   *Connect to Git* → selecciona el repo.

3. **Configuración del build** (importante):
   - Framework preset: **None**
   - Build command: *(dejar vacío)*
   - Build output directory: **`public`**

4. *Save and Deploy*. En ~1 minuto tendrás la web en `https://gongtime-cf-test.pages.dev`.

A partir de aquí, **cada `git push` a `main` despliega automáticamente**, y cada
pull request genera una URL de preview propia.

## Probar los endpoints

Desde la propia web (tiene botones para las tres pruebas) o por terminal:

```bash
curl https://TU-PROYECTO.pages.dev/api/edge
curl "https://TU-PROYECTO.pages.dev/api/cambio?divisa=GBP"
curl -X POST https://TU-PROYECTO.pages.dev/api/contacto \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Javi","mensaje":"Hola desde curl"}'
```

## Conectar con vuestro n8n (opcional)

1. Crea un workflow en n8n con un nodo *Webhook* (método POST) y copia su URL.
2. En Cloudflare: tu proyecto → *Settings* → *Environment variables* →
   añade `N8N_WEBHOOK_URL` con esa URL (marca *Encrypt*).
3. Redespliega (o haz un push). El endpoint `/api/contacto` pasará de modo
   simulación a reenviar los mensajes a n8n de verdad.

Este mismo patrón (variable de entorno secreta + `fetch` desde la función) es el
que usaríais para la `service_role key` de Supabase u otras credenciales que
nunca deben llegar al navegador.

## Desarrollo en local (opcional)

```bash
npm install -g wrangler
wrangler pages dev public
```

Levanta la web y las funciones en `http://localhost:8788`.

## Costes de esta prueba

- Web estática: **0 €** (peticiones y ancho de banda ilimitados).
- Functions: **0 €** hasta 100.000 peticiones/día. Más allá, plan Workers Paid: 5 $/mes.
# Prueba-Gong-Time
