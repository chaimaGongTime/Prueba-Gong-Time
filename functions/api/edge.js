/**
 * GET /api/edge
 * Demuestra que el código corre en el edge de Cloudflare.
 * Devuelve datos que solo existen en el servidor (request.cf),
 * imposibles de obtener desde el navegador.
 */
export async function onRequestGet(context) {
  const cf = context.request.cf || {};

  const data = {
    ok: true,
    mensaje: "Esta respuesta se generó en una Pages Function, no en el navegador.",
    edge: {
      datacenter: cf.colo || "desconocido",
      ciudad: cf.city || "desconocida",
      pais: cf.country || "desconocido",
      protocolo_http: cf.httpProtocol || "desconocido",
      version_tls: cf.tlsVersion || "desconocida",
    },
    timestamp_servidor: new Date().toISOString(),
  };

  return new Response(JSON.stringify(data, null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
