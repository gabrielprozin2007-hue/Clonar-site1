const { randomUUID } = require("node:crypto");

const productIds = new Set([
  "fone-pulse",
  "tenis-urbano",
  "relogio-tempo",
  "camera-instantanea",
  "perfume-jardim",
  "mochila-caminhos",
  "lampada-acolhe",
  "garrafa-movimento",
  "caixa-som",
  "teclado-compacto",
  "bolsa-casual",
  "camiseta-basica",
  "caneca-ceramica",
  "almofada-conforto",
  "hidratante-suave",
  "skincare-essencial",
  "tapete-yoga",
  "corda-treino",
  "oculos-urbanos",
  "bola-fitness",
]);

function respond(res, status, body) {
  return res.status(status).json(body);
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return respond(res, 405, { error: "Use POST para criar um checkout." });
  }

  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken || !accessToken.startsWith("TEST-")) {
    return respond(res, 503, {
      error: "Configure MP_ACCESS_TOKEN com um token de teste TEST- na Vercel.",
    });
  }

  const items = req.body && req.body.items;
  if (!Array.isArray(items) || items.length === 0 || items.length > productIds.size) {
    return respond(res, 400, { error: "O carrinho está vazio ou é inválido." });
  }

  const seenIds = new Set();
  let quantityTotal = 0;
  for (const item of items) {
    if (
      !item ||
      typeof item.id !== "string" ||
      !productIds.has(item.id) ||
      seenIds.has(item.id) ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 99
    ) {
      return respond(res, 400, { error: "O carrinho contém um produto ou quantidade inválida." });
    }
    seenIds.add(item.id);
    quantityTotal += item.quantity;
  }

  const siteOrigin = process.env.APP_URL
    ? process.env.APP_URL.replace(/\/+$/, "")
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : null;
  const externalReference = `rufino-test-${randomUUID()}`;
  const preference = {
    items: [
      {
        title: "Pedido de teste - Rufino Store",
        quantity: 1,
        unit_price: quantityTotal,
        currency_id: "BRL",
      },
    ],
    external_reference: externalReference,
    metadata: { environment: "sandbox" },
  };

  if (siteOrigin) {
    preference.back_urls = {
      success: siteOrigin,
      pending: siteOrigin,
      failure: siteOrigin,
    };
  }

  let providerResponse;
  try {
    providerResponse = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "X-Idempotency-Key": randomUUID(),
      },
      body: JSON.stringify(preference),
    });
  } catch {
    return respond(res, 502, { error: "Não foi possível conectar ao Mercado Pago Sandbox." });
  }

  let result;
  try {
    result = await providerResponse.json();
  } catch {
    return respond(res, 502, { error: "O Mercado Pago retornou uma resposta inválida." });
  }

  if (!providerResponse.ok) {
    return respond(res, 502, {
      error: "O Mercado Pago não aceitou o checkout. Verifique a configuração sandbox na Vercel.",
    });
  }

  let checkoutUrl;
  try {
    checkoutUrl = new URL(result.sandbox_init_point);
  } catch {
    return respond(res, 502, { error: "O Mercado Pago não retornou um link de sandbox." });
  }

  const hostname = checkoutUrl.hostname.toLowerCase();
  const isMercadoPago =
    hostname === "mercadopago.com" ||
    hostname.endsWith(".mercadopago.com") ||
    hostname === "mercadopago.com.br" ||
    hostname.endsWith(".mercadopago.com.br");
  if (checkoutUrl.protocol !== "https:" || !isMercadoPago) {
    return respond(res, 502, { error: "O Mercado Pago retornou um endereço de checkout inválido." });
  }

  return respond(res, 201, {
    checkoutUrl: checkoutUrl.toString(),
    externalReference,
  });
};
