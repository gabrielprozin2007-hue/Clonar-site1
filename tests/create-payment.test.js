const assert = require("node:assert/strict");
const test = require("node:test");
const handler = require("../api/create-payment.js");

function createResponse() {
  return {
    statusCode: 0,
    body: null,
    headers: {},
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    setHeader(name, value) {
      this.headers[name] = value;
    },
  };
}

async function withSandboxEnvironment(run) {
  const previousToken = process.env.MP_ACCESS_TOKEN;
  const previousAppUrl = process.env.APP_URL;
  const previousVercelUrl = process.env.VERCEL_URL;
  const previousFetch = global.fetch;
  process.env.MP_ACCESS_TOKEN = "TEST-sandbox-token";
  delete process.env.APP_URL;
  delete process.env.VERCEL_URL;

  try {
    await run();
  } finally {
    if (previousToken === undefined) delete process.env.MP_ACCESS_TOKEN;
    else process.env.MP_ACCESS_TOKEN = previousToken;
    if (previousAppUrl === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = previousAppUrl;
    if (previousVercelUrl === undefined) delete process.env.VERCEL_URL;
    else process.env.VERCEL_URL = previousVercelUrl;
    global.fetch = previousFetch;
  }
}

test("creates a sandbox preference with server-priced product line items", async () => {
  await withSandboxEnvironment(async () => {
    let preference;
    global.fetch = async (url, options) => {
      assert.equal(url, "https://api.mercadopago.com/checkout/preferences");
      assert.equal(options.headers.Authorization, "Bearer TEST-sandbox-token");
      preference = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ({
          sandbox_init_point:
            "https://sandbox.mercadopago.com.br/checkout/v1/redirect?pref_id=test",
        }),
      };
    };

    const response = createResponse();
    await handler(
      {
        method: "POST",
        body: {
          items: [{ id: "fone-pulse", quantity: 2, unit_price: 0.01 }],
        },
      },
      response,
    );

    assert.equal(response.statusCode, 201);
    assert.equal(preference.items[0].title, "Fone Pulse sem fio");
    assert.equal(preference.items[0].quantity, 2);
    assert.equal(preference.items[0].unit_price, 1);
    assert.equal(preference.items[0].currency_id, "BRL");
    assert.equal(preference.items.length, 1);
    assert.match(response.body.checkoutUrl, /^https:\/\/sandbox\.mercadopago\.com\.br\//);
    assert.match(response.body.externalReference, /^rufino-test-/);
  });
});

test("creates separate preference lines for different cart products", async () => {
  await withSandboxEnvironment(async () => {
    let preference;
    global.fetch = async (url, options) => {
      preference = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ({
          sandbox_init_point: "https://sandbox.mercadopago.com/checkout/v1/redirect?pref_id=test",
        }),
      };
    };

    const response = createResponse();
    await handler(
      {
        method: "POST",
        body: {
          items: [
            { id: "fone-pulse", quantity: 2 },
            { id: "tenis-urbano", quantity: 1 },
          ],
        },
      },
      response,
    );

    assert.equal(response.statusCode, 201);
    assert.deepEqual(
      preference.items.map(({ title, quantity, unit_price }) => ({ title, quantity, unit_price })),
      [
        { title: "Fone Pulse sem fio", quantity: 2, unit_price: 1 },
        { title: "Tênis urbano movimento", quantity: 1, unit_price: 1 },
      ],
    );
  });
});

test("rejects production tokens instead of opening a live checkout", async () => {
  await withSandboxEnvironment(async () => {
    process.env.MP_ACCESS_TOKEN = "APP_USR-production-token";
    let providerCalled = false;
    global.fetch = async () => {
      providerCalled = true;
      throw new Error("The provider must not be called with a production token.");
    };

    const response = createResponse();
    await handler({ method: "POST", body: { items: [{ id: "fone-pulse", quantity: 1 }] } }, response);

    assert.equal(response.statusCode, 503);
    assert.equal(providerCalled, false);
  });
});

test("rejects products outside the catalog", async () => {
  await withSandboxEnvironment(async () => {
    let providerCalled = false;
    global.fetch = async () => {
      providerCalled = true;
      throw new Error("The provider must not be called for invalid items.");
    };

    const response = createResponse();
    await handler({ method: "POST", body: { items: [{ id: "unknown-item", quantity: 1 }] } }, response);

    assert.equal(response.statusCode, 400);
    assert.equal(providerCalled, false);
  });
});

test("never falls back to a live checkout URL", async () => {
  await withSandboxEnvironment(async () => {
    global.fetch = async () => ({
      ok: true,
      json: async () => ({ init_point: "https://www.mercadopago.com/checkout/live" }),
    });

    const response = createResponse();
    await handler({ method: "POST", body: { items: [{ id: "fone-pulse", quantity: 1 }] } }, response);

    assert.equal(response.statusCode, 502);
    assert.match(response.body.error, /sandbox/);
  });
});
