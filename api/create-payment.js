const { randomUUID } = require("node:crypto");

const products = {
  "fone-pulse": "Fone Pulse sem fio",
  "tenis-urbano": "Tênis urbano movimento",
  "relogio-tempo": "Relógio tempo leve",
  "camera-instantanea": "Câmera instantânea retrô",
  "perfume-jardim": "Perfume Jardim Solar",
  "mochila-caminhos": "Mochila para novos caminhos",
  "lampada-acolhe": "Luminária aconchego",
  "garrafa-movimento": "Garrafa movimento 700 ml",
  "caixa-som": "Caixa de som portátil",
  "teclado-compacto": "Teclado compacto",
  "bolsa-casual": "Bolsa casual do dia a dia",
  "camiseta-basica": "Camiseta básica essencial",
  "caneca-ceramica": "Caneca de cerâmica",
  "almofada-conforto": "Almofada toque macio",
  "hidratante-suave": "Hidratante cuidado suave",
  "skincare-essencial": "Sérum rotina essencial",
  "tapete-yoga": "Tapete para alongamento",
  "corda-treino": "Corda de treino",
  "oculos-urbanos": "Óculos de sol urbanos",
  "bola-fitness": "Bola para treino funcional",
};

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
  if (!Array.isArray(items) || items.length === 0 || items.length > Object.keys(products).length) {
    return respond(res, 400, { error: "O carrinho está vazio ou é inválido." });
  }

  const seenIds = new Set();
  let quantityTotal = 0;
  for (const item of items) {
    if (
      !item ||
      typeof item.id !== "string" ||
      !Object.hasOwn(products, item.id) ||
      seenIds.has(item.id) ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 99
    ) {
      return respond(res, 400, { error: "O carrinho contém um produto ou quantidade inválida." });
    }
    seenIds.add(item.id);
    quantityTotal += item.quantity;
    if (quantityTotal > 999) {
      return respond(res, 400, { error: "O carrinho excede o limite de unidades por pedido." });
    }
  }

  const siteOrigin = process.env.APP_URL
    ? process.env.APP_URL.replace(/\/+$/, "")
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : null;
  const externalReference = `rufino-test-${randomUUID()}`;
  const preference = {
    items: items.map((item) => ({
      title: products[item.id],
      quantity: item.quantity,
      unit_price: 1,
      currency_id: "BRL",
    })),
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
