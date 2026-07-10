/**
 * GET /api/cambio?divisa=USD
 * Ejemplo de petición server-to-server a una API externa.
 * La función llama a la API del Banco Central Europeo (frankfurter.dev)
 * desde el edge de Cloudflare y devuelve el resultado procesado.
 *
 * Este es el mismo patrón que usaríais para llamar a Supabase o a n8n
 * con credenciales secretas sin exponerlas al navegador.
 */
export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const divisa = (url.searchParams.get("divisa") || "USD").toUpperCase();

  const permitidas = ["USD", "GBP", "JPY", "CHF", "MXN"];
  if (!permitidas.includes(divisa)) {
    return json({ ok: false, error: `Divisa no soportada. Usa: ${permitidas.join(", ")}` }, 400);
  }

  try {
    const respuesta = await fetch(`https://api.frankfurter.dev/v1/latest?base=EUR&symbols=${divisa}`);

    if (!respuesta.ok) {
      return json({ ok: false, error: `La API externa respondió ${respuesta.status}` }, 502);
    }

    const datos = await respuesta.json();

    return json({
      ok: true,
      fuente: "Banco Central Europeo (via frankfurter.dev)",
      fecha_datos: datos.date,
      cambio: {
        base: "EUR",
        divisa,
        tasa: datos.rates[divisa],
      },
      nota: "Petición realizada desde la Pages Function, no desde tu navegador.",
    });
  } catch (err) {
    return json({ ok: false, error: `Error de red: ${err.message}` }, 502);
  }
}

function json(cuerpo, status = 200) {
  return new Response(JSON.stringify(cuerpo, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
