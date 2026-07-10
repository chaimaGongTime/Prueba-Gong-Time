/**
 * POST /api/contacto
 * Ejemplo de endpoint POST con variable de entorno secreta.
 *
 * Si configuráis la variable N8N_WEBHOOK_URL en el panel de Cloudflare
 * (Settings → Environment variables), la función reenviará el mensaje
 * a vuestro n8n. Si no está configurada, responde en modo simulación
 * para que la prueba funcione igualmente.
 *
 * Prueba con:
 *   curl -X POST https://TU-PROYECTO.pages.dev/api/contacto \
 *     -H "Content-Type: application/json" \
 *     -d '{"nombre":"Javi","mensaje":"Probando Cloudflare Pages"}'
 */
export async function onRequestPost(context) {
  let cuerpo;
  try {
    cuerpo = await context.request.json();
  } catch {
    return json({ ok: false, error: "El cuerpo debe ser JSON válido." }, 400);
  }

  const { nombre, mensaje } = cuerpo;
  if (!nombre || !mensaje) {
    return json({ ok: false, error: "Faltan los campos 'nombre' y/o 'mensaje'." }, 400);
  }

  const webhookUrl = context.env.N8N_WEBHOOK_URL;

  // Sin webhook configurado: modo simulación
  if (!webhookUrl) {
    return json({
      ok: true,
      modo: "simulacion",
      recibido: { nombre, mensaje },
      nota: "Configura N8N_WEBHOOK_URL en Cloudflare para reenviar esto a n8n de verdad.",
    });
  }

  // Con webhook configurado: reenvío real a n8n
  try {
    const respuesta = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        origen: "gongtime-cf-test",
        nombre,
        mensaje,
        recibido_en: new Date().toISOString(),
      }),
    });

    return json({
      ok: respuesta.ok,
      modo: "n8n",
      estado_n8n: respuesta.status,
      nota: respuesta.ok
        ? "Mensaje reenviado a n8n correctamente."
        : "n8n respondió con un error. Revisa el workflow.",
    }, respuesta.ok ? 200 : 502);
  } catch (err) {
    return json({ ok: false, error: `No se pudo contactar con n8n: ${err.message}` }, 502);
  }
}

function json(cuerpo, status = 200) {
  return new Response(JSON.stringify(cuerpo, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
