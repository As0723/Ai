export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return corsResponse(null, 204);
    }

    if (url.pathname === "/api/alipay/app-pay" && request.method === "POST") {
      try {
        const body = await request.json();
        const orderStr = await createAppPayOrderStr(body, env);
        return corsJson({ orderStr });
      } catch (error) {
        return corsJson(
          { error: error instanceof Error ? error.message : "创建订单失败" },
          400,
        );
      }
    }

    if (url.pathname === "/api/alipay/notify" && request.method === "POST") {
      const params = Object.fromEntries(await request.formData());
      const verified = await verifyAlipayNotify(params, env);
      return new Response(verified ? "success" : "failure", {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    return corsJson({ error: "Not Found" }, 404);
  },
};

function corsJson(data, status = 200) {
  return corsResponse(JSON.stringify(data), status, "application/json; charset=utf-8");
}

function corsResponse(body, status = 200, contentType = "text/plain; charset=utf-8") {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": contentType,
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

async function createAppPayOrderStr(body, env) {
  const outTradeNo = String(body.out_trade_no || "").trim();
  const totalAmount = String(body.total_amount || "").trim();
  const subject = String(body.subject || "").trim();

  if (!/^[A-Za-z0-9_]+$/.test(outTradeNo) || outTradeNo.length > 64) {
    throw new Error("out_trade_no 必须为字母、数字或下划线，且长度不超过 64");
  }
  if (!/^(?:[1-9]\d{0,7}|0\.[1-9]\d?|[1-9]\d*\.\d{2})$/.test(totalAmount)
      || !/^\d+(?:\.\d{1,2})?$/.test(totalAmount)
      || Number(totalAmount) < 0.01
      || Number(totalAmount) > 100000000) {
    throw new Error("total_amount 无效");
  }
  if (!subject || subject.length > 256 || /[\/=&]/.test(subject)) {
    throw new Error("subject 无效");
  }
  if (!env.ALIPAY_APP_ID || !env.ALIPAY_PRIVATE_KEY) {
    throw new Error("未配置 ALIPAY_APP_ID 或 ALIPAY_PRIVATE_KEY");
  }

  const bizContent = {
    out_trade_no: outTradeNo,
    total_amount: totalAmount,
    subject,
    product_code: "QUICK_MSECURITY_PAY",
  };
  if (body.time_expire) bizContent.time_expire = String(body.time_expire);
  if (body.goods_detail) bizContent.goods_detail = body.goods_detail;
  if (body.extend_params) bizContent.extend_params = body.extend_params;

  const params = {
    app_id: env.ALIPAY_APP_ID,
    method: "alipay.trade.app.pay",
    format: "json",
    charset: "UTF-8",
    sign_type: "RSA2",
    timestamp: alipayTimestamp(),
    version: "1.0",
    biz_content: JSON.stringify(bizContent),
  };
  if (body.notify_url || env.ALIPAY_NOTIFY_URL) {
    params.notify_url = body.notify_url || env.ALIPAY_NOTIFY_URL;
  }

  const signContent = Object.keys(params).sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  const sign = await rsa2Sign(signContent, env.ALIPAY_PRIVATE_KEY);
  const orderStr = Object.keys(params).sort()
    .map((key) => `${key}=${encodeAlipay(params[key])}`)
    .join("&");

  return `${orderStr}&sign=${encodeAlipay(sign)}&sign_type=${encodeAlipay("RSA2")}`;
}

function alipayTimestamp() {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day} ${values.hour}:${values.minute}:${values.second}`;
}

function encodeAlipay(value) {
  return encodeURIComponent(String(value)).replace(/%20/g, "+");
}

function pemToBytes(pem, label) {
  const normalized = pem
    .replace(`-----BEGIN ${label}-----`, "")
    .replace(`-----END ${label}-----`, "")
    .replace(/\s/g, "");
  return Uint8Array.from(atob(normalized), (char) => char.charCodeAt(0));
}

async function rsa2Sign(content, privateKeyPem) {
  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToBytes(privateKeyPem, "PRIVATE KEY"),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(content),
  );
  return btoa(String.fromCharCode(...new Uint8Array(signature)));
}

async function verifyAlipayNotify(params, env) {
  if (!env.ALIPAY_PUBLIC_KEY || !params.sign) return false;
  const content = Object.keys(params)
    .filter((key) => key !== "sign" && key !== "sign_type")
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  const publicKey = await crypto.subtle.importKey(
    "spki",
    pemToBytes(env.ALIPAY_PUBLIC_KEY, "PUBLIC KEY"),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"],
  );
  return crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    publicKey,
    Uint8Array.from(atob(params.sign), (char) => char.charCodeAt(0)),
    new TextEncoder().encode(content),
  );
}

## 部署

可直接使用仓库中的 `worker.js` 和 `wrangler.toml` 部署：

```bash
npx wrangler secret put ALIPAY_APP_ID
npx wrangler secret put ALIPAY_PRIVATE_KEY
npx wrangler secret put ALIPAY_PUBLIC_KEY
npx wrangler secret put ALIPAY_NOTIFY_URL
npx wrangler deploy
```

私钥使用 PKCS#8 格式（`BEGIN PRIVATE KEY`），公钥使用 SPKI 格式（`BEGIN PUBLIC KEY`）。通知地址必须是公网 HTTPS 地址；异步通知验签通过后再更新订单状态，按支付宝要求原样返回 `success`。