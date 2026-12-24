/**
 * Dev-only stand-in for the backend, so the frontend runs while
 * ../applehousebe (Java / Spring Boot) is still being written.
 *
 *   node mock-api/server.js        # listens on :8000, the port VITE_API_URL points at
 *
 * Zero dependencies. Every reply uses the envelope the axios client expects:
 *   { message, status, metadata }
 *
 * Routes fall into two groups:
 *   - handlers below  -> real shapes, enough for the screens to render
 *   - everything else -> 200 with `metadata: []`, which keeps the UI quiet
 *
 * As each endpoint lands in Java, delete its handler here. When the table is
 * empty the mock has done its job.
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.MOCK_PORT || 8000);
const PREFIX = "/api/v1";
const data = JSON.parse(fs.readFileSync(path.join(here, "data.json"), "utf8"));

const ok = (metadata, message = "Success") => ({ message, status: 200, metadata });

/* The client reads `metadata.data` and `metadata.pagination.totalPages`,
   and counts pages from 1. */
function paginate(items, query) {
  const limit = Math.max(1, Number(query.limit) || 10);
  const current = Math.max(1, Number(query.page) || 1);
  const start = (current - 1) * limit;
  return {
    data: items.slice(start, start + limit),
    pagination: {
      totalItems: items.length,
      totalPages: Math.max(1, Math.ceil(items.length / limit)),
      currentPage: current,
      limit,
    },
  };
}

function selectProducts(query) {
  let list = data.products;
  const slug = query.categorySlug;
  if (slug && slug !== "undefined") {
    const category = data.categories.find((c) => c.category_slug === slug);
    if (category) list = list.filter((p) => p.product_category.includes(category._id));
  }
  if (query.categoryId) {
    list = list.filter((p) => p.product_category.includes(query.categoryId));
  }
  const text = (query.search || query.textSearch || "").trim().toLowerCase();
  if (text) {
    list = list.filter((p) => p.product_name.toLowerCase().includes(text));
  }
  const min = Number(query.minPrice);
  const max = Number(query.maxPrice);
  if (Number.isFinite(min) && min > 0) {
    list = list.filter((p) => p.product_price.priceAfterDiscount >= min);
  }
  if (Number.isFinite(max) && max > 0) {
    list = list.filter((p) => p.product_price.priceAfterDiscount <= max);
  }
  const price = (p) => p.product_price.priceAfterDiscount;
  if (query.sortBy === "priceAsc") list = [...list].sort((a, b) => price(a) - price(b));
  if (query.sortBy === "priceDesc") list = [...list].sort((a, b) => price(b) - price(a));
  return list;
}

/* The detail page matches a SKU by comparing sku_index element-wise against
   the selected variant options, and reads sku_price as an object. Two SKUs
   give the variant picker something to switch between. */
const SKU_CONDITIONS = [
  { label: "Mới 100%", rate: 1 },
  { label: "Like new", rate: 0.9 },
];

function skuListFor(product) {
  const base = product.product_price;
  return SKU_CONDITIONS.map((condition, index) => ({
    _id: `${product._id}-sku-${index}`,
    sku_id: `${product._id}-sku-${index}`,
    product_id: product._id,
    sku_index: [index],
    sku_default: index === 0,
    sku_name: `${product.product_name} - ${condition.label}`,
    sku_price: {
      originalPrice: Math.round(base.originalPrice * condition.rate),
      priceAfterDiscount: Math.round(base.priceAfterDiscount * condition.rate),
      promotionId: null,
    },
    sku_stock: Math.max(1, Math.round(product.product_quantity / (index + 1))),
    sku_imgs: product.product_images || [product.product_thumb],
    loyalPointRate: 0,
  }));
}

/* The seed products carry no variations, attributes or extra images, and the
   detail page reads all three. Filling them here keeps the shape complete
   without editing the seed. */
function detailFor(product) {
  return {
    ...product,
    product_more_imgs: product.product_more_imgs || product.product_images || [],
    /* The spec sidebar reads groups, not flat pairs:
       [{ groupName, attributes: [{ displayName, value }] }]. */
    product_attributes: product.product_attributes || [
      {
        groupName: "Thông tin chung",
        attributes: [
          { displayName: "Thương hiệu", value: product.product_brand || "Apple" },
          { displayName: "Danh mục", value: product.product_categoryName || "" },
          { displayName: "Bảo hành", value: "12 tháng" },
        ],
      },
      {
        groupName: "Kho hàng",
        attributes: [
          { displayName: "Tồn kho", value: String(product.product_quantity ?? 0) },
          { displayName: "Đã bán", value: String(product.product_sold ?? 0) },
        ],
      },
    ],
    product_variations: product.product_variations || [
      {
        name: "Phiên bản",
        options: SKU_CONDITIONS.map((condition) => condition.label),
        images: [],
      },
    ],
  };
}

const now = Date.now();
const flashSaleProducts = data.products.filter((p) => p.product_price.discount > 0);

/* ------------------------------------------------------------------ routes */
/* "METHOD /path" -> handler(ctx). `:name` captures a segment into ctx.params. */

const routes = {
  /* Auth. Signing in accepts anything; the user object is what the client stores. */
  "POST /auth/sign-in": ({ body }) =>
    ok({
      user: {
        _id: "000000000000000000000001",
        usr_email: body.email || "dev@applehouse.local",
        usr_name: "Dev User",
        usr_role: "USER",
        usr_avatar: "",
      },
      accessToken: "mock-access-token",
      refreshToken: "mock-refresh-token",
    }),
  "POST /auth/sign-up": () => ok({ message: "mock sign-up" }),
  "POST /auth/log-out": () => ok({}),
  "POST /auth/forgot-password": () => ok({}),
  "POST /auth/reset-password": () => ok({}),
  /* Returning null rather than 401 keeps the client off the /access-denied redirect. */
  "GET /auth/account": () => ok({ user: null }),

  /* Category */
  "GET /category/all": () => ok(data.categories),
  "GET /category/find-one/:id": ({ params }) =>
    ok(data.categories.find((c) => c._id === params.id) || null),

  /* Product */
  "GET /product/popular-product": () => ok(data.products.slice(0, 12)),
  "GET /product/home-page-product": () => ok(data.products.slice(0, 20)),
  /* One endpoint, two jobs: a single product when spu_id is given, a page otherwise. */
  "GET /product/spu": ({ query }) => {
    if (!query.spu_id) return ok(paginate(selectProducts(query), query));
    const product =
      data.products.find((p) => p._id === query.spu_id) ||
      data.products.find((p) => p.product_slug === query.spu_id);
    if (!product) return { message: "Product not found", status: 404, metadata: null };
    return ok({ spu_info: detailFor(product), sku_list: skuListFor(product) });
  },
  "GET /product/spu/filter": ({ query }) => ok(paginate(selectProducts(query), query)),
  "GET /product/spu/get-all": ({ query }) => ok(paginate(selectProducts(query), query)),
  "GET /product/spu/get-published": ({ query }) => ok(paginate(selectProducts(query), query)),
  "GET /product/spu/get-draft": ({ query }) => ok(paginate([], query)),
  "POST /product/published/all": ({ body }) => ok(selectProducts(body)),

  /* Page layout. A null layout makes the page fall back to DEFAULT_HOME_LAYOUT. */
  "GET /page/:slug": () => ok({ layout: null }),

  /* Promotion */
  /* The client shifts its clock +7h before comparing, so endTime has to clear
     that skew or the sale reads as already over. */
  "GET /promotion/active-flash-sale": () =>
    ok({
      prom_name: "Flash Sale (mock)",
      isUpcoming: false,
      startTime: new Date(now - 36e5).toISOString(),
      endTime: new Date(now + 12 * 36e5).toISOString(),
      appliedProduct: flashSaleProducts.slice(0, 8),
    }),
  "GET /promotion/get-event": () => ok([]),
  "GET /promotion/get-events": () => ok([]),
  "GET /promotion/get-list": ({ query }) => ok(paginate([], query)),

  /* Comments and ratings. Empty but correctly shaped: the page reads
     metadata.ratingCounts.length and metadata.pagination.totalPages. */
  "GET /comment": ({ query }) => {
    const page = paginate([], query);
    return ok({ comments: page.data, pagination: page.pagination });
  },
  "POST /comment": ({ body }) => ok({ ...body, _id: `comment-${Date.now()}` }),
  "GET /comment/total-rating-comment/:productId": () =>
    ok({ totalComments: 0, ratingCounts: [] }),
  "GET /comment/rating-count/:productId": () => ok([]),
  "GET /comment/with-rating/:productId": ({ query }) => {
    const page = paginate([], query);
    return ok({ comments: page.data, pagination: page.pagination });
  },
  /* Returning false keeps the "write a review" form closed; the catch-all's
     [] is truthy and would open it for a guest. */
  "POST /order/check-purchase": () => ok(false),

  /* View tracking. The page fires this and ignores the result. */
  "POST /spu-view": () => ok({}),

  /* Notifications, roles and the guest cart. Shaped but empty: these four were
     the only calls still falling through to the catch-all, so mocking them keeps
     the "? METHOD /path" lines in the log a true list of what the backend owes. */
  "POST /notification": () => ok([]),
  "GET /rbac/list/roles": () => ok([]),
  "POST /cart/cart-for-local": ({ body }) =>
    ok({
      cart_products: body?.carts || [],
      cart_count_product: (body?.carts || []).length,
    }),
  "POST /comment/check-has-purchased": () => ok(false),

  /* Shop settings */
  "GET /setting/shop": () =>
    ok({
      shop_name: "AppleHouse",
      shop_email: "dev@applehouse.local",
      shop_phone: "0000000000",
      shop_address: "Localhost",
      shop_logo: "",
      loyaltyPointRate: 0.01,
    }),

  /* Cart */
  "GET /cart": () => ok({ cart_products: [], cart_count_product: 0 }),
};

/* ------------------------------------------------------------------- engine */

const compiled = Object.entries(routes).map(([key, handler]) => {
  const [method, pattern] = key.split(" ");
  const names = [];
  const source = pattern
    .split("/")
    .map((seg) => {
      if (!seg.startsWith(":")) return seg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      names.push(seg.slice(1));
      return "([^/]+)";
    })
    .join("/");
  return { method, regex: new RegExp(`^${source}$`), names, handler, pattern };
});

function match(method, pathname) {
  for (const route of compiled) {
    if (route.method !== method) continue;
    const m = route.regex.exec(pathname);
    if (!m) continue;
    const params = {};
    route.names.forEach((name, i) => (params[name] = decodeURIComponent(m[i + 1])));
    return { route, params };
  }
  return null;
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  /* withCredentials is on, so the origin has to be echoed back, not "*". */
  const origin = req.headers.origin || "*";
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Vary", "Origin");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Authorization, Content-Type, Accept, x-client-id, refreshToken, x-no-retry"
  );
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PATCH, PUT, DELETE, OPTIONS"
  );

  if (req.method === "OPTIONS") {
    res.writeHead(204).end();
    return;
  }

  const url = new URL(req.url, `http://localhost:${PORT}`);
  const query = Object.fromEntries(url.searchParams);

  /* Socket.IO is not implemented; answer the handshake so the client gives up
     quickly instead of retrying against a refused connection. */
  if (url.pathname.startsWith("/socket.io/")) {
    res.writeHead(501, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "socket.io not mocked", status: 501 }));
    return;
  }

  const pathname = url.pathname.startsWith(PREFIX)
    ? url.pathname.slice(PREFIX.length) || "/"
    : url.pathname;

  const hit = match(req.method, pathname);
  const body = ["POST", "PATCH", "PUT"].includes(req.method) ? await readBody(req) : {};

  let payload;
  if (hit) {
    payload = hit.route.handler({ params: hit.params, query, body, req });
    console.log(`  ${req.method} ${pathname}`);
  } else {
    /* An array satisfies .map/.length and leaves property reads undefined,
       which optional chaining in the client already handles. */
    payload = { message: `mock: no handler for ${req.method} ${pathname}`, status: 200, metadata: [] };
    console.log(`? ${req.method} ${pathname}   <- falling through to the catch-all`);
  }

  const json = JSON.stringify(payload);
  res.writeHead(payload.status || 200, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(json),
  });
  res.end(json);
});

server.listen(PORT, () => {
  console.log(`mock api  http://localhost:${PORT}${PREFIX}`);
  console.log(`${compiled.length} routes, ${data.products.length} products, ${data.categories.length} categories`);
  console.log("lines marked ? are endpoints with no handler yet\n");
});
