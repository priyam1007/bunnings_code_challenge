const fs = require("fs");
const path = require("path");

const INPUT_DIR = path.join(
  __dirname,
  "..",
  "..",
  "Inputs",
  "tht-sizzling-hot-products",
  "inputs",
);

const PRODUCTS_FILE = path.join(INPUT_DIR, "products.json");
const ORDERS_FILE = path.join(INPUT_DIR, "orders.json");
const TODAY = "23/04/2026";

function parseDate(value) {
  const [day, month, year] = value.split("/").map(Number);
  return new Date(year, month - 1, day);
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function loadData() {
  const products = readJson(PRODUCTS_FILE);
  const orders = readJson(ORDERS_FILE);
  return { products, orders };
}

function buildProductLookup(products) {
  return products.reduce((lookup, product) => {
    lookup[product.id] = product.name;
    return lookup;
  }, {});
}

function compareTopProducts(a, b) {
  if (a.count !== b.count) {
    return b.count - a.count;
  }

  return a.name.localeCompare(b.name);
}

function computeResultsFromData(products, orders, today = TODAY) {
  const productNames = buildProductLookup(products);
  const completedOrders = new Map();
  const dayCustomerProductCounts = new Map();
  const dayProductCounts = new Map();
  const periodProductCounts = new Map();
  const activeByDayCustomerProduct = new Map();

  // Central helper used by the aggregation buckets below.
  // It keeps the maps tidy by removing zero-value entries after cancellations.
  const addCount = (map, key, productId, delta) => {
    if (!map.has(key)) {
      map.set(key, new Map());
    }

    const bucket = map.get(key);
    bucket.set(productId, (bucket.get(productId) || 0) + delta);
    if (bucket.get(productId) === 0) {
      bucket.delete(productId);
    }
    if (bucket.size === 0) {
      map.delete(key);
    }
  };

  for (const order of orders) {
    if (order.status === "completed") {
      completedOrders.set(order.orderId, order);

      const uniqueEntries = new Set();
      for (const entry of order.entries || []) {
        uniqueEntries.add(entry.id);
      }

      for (const productId of uniqueEntries) {
        const dayCustomerKey = `${order.date}|${order.customerId}|${productId}`;
        if (!activeByDayCustomerProduct.has(dayCustomerKey)) {
          activeByDayCustomerProduct.set(dayCustomerKey, order.orderId);
          addCount(dayCustomerProductCounts, `${order.date}|${order.customerId}`, productId, 1);
          addCount(dayProductCounts, order.date, productId, 1);
          addCount(periodProductCounts, "period", productId, 1);
        }
      }
    }

    if (order.status === "cancelled") {
      const completedOrder = completedOrders.get(order.orderId);
      if (!completedOrder) {
        continue;
      }

      const uniqueEntries = new Set();
      for (const entry of completedOrder.entries || []) {
        uniqueEntries.add(entry.id);
      }

      for (const productId of uniqueEntries) {
        const dayCustomerKey = `${completedOrder.date}|${completedOrder.customerId}|${productId}`;
        const activeOrderId = activeByDayCustomerProduct.get(dayCustomerKey);

        if (activeOrderId === completedOrder.orderId) {
          activeByDayCustomerProduct.delete(dayCustomerKey);
          addCount(dayCustomerProductCounts, `${completedOrder.date}|${completedOrder.customerId}`, productId, -1);
          addCount(dayProductCounts, completedOrder.date, productId, -1);
          addCount(periodProductCounts, "period", productId, -1);
        }
      }
    }
  }

  const toTopProduct = (bucket) => {
    if (!bucket || bucket.size === 0) {
      return null;
    }

    return [...bucket.entries()]
      .map(([productId, count]) => ({
        id: productId,
        name: productNames[productId] || productId,
        count,
      }))
      .sort(compareTopProducts)[0];
  };

  const dailyResults = [...dayProductCounts.entries()]
    .filter(([date]) => parseDate(date) <= parseDate(today))
    .sort(([a], [b]) => parseDate(a) - parseDate(b))
    .map(([date, bucket]) => ({
      date,
      topProduct: toTopProduct(bucket),
    }));

  const periodTopProduct = toTopProduct(periodProductCounts.get("period"));

  return {
    dailyResults,
    period: {
      range: `21/04/2026 - ${today}`,
      topProduct: periodTopProduct,
    },
  };
}

function computeResults() {
  const { products, orders } = loadData();
  return computeResultsFromData(products, orders);
}

module.exports = {
  computeResults,
  computeResultsFromData,
  buildProductLookup,
  compareTopProducts,
  parseDate,
};
