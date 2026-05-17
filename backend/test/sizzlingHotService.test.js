const test = require("node:test");
const assert = require("node:assert/strict");
const {
  computeResults,
  computeResultsFromData,
} = require("../services/sizzlingHotService");

test("computes the expected daily winners and 3-day winner from the supplied inputs", () => {
  const result = computeResults();

  assert.deepEqual(result.dailyResults, [
    {
      date: "21/04/2026",
      topProduct: {
        id: "P1",
        name: "Ezy Storage 37L Flexi Laundry Basket - White",
        count: 3,
      },
    },
    {
      date: "22/04/2026",
      topProduct: {
        id: "P1",
        name: "Ezy Storage 37L Flexi Laundry Basket - White",
        count: 2,
      },
    },
    {
      date: "23/04/2026",
      topProduct: {
        id: "P6",
        name: "Arlec 160W Crystalline Solar Foldable Charging Kit",
        count: 1,
      },
    },
  ]);

  assert.deepEqual(result.period, {
    range: "21/04/2026 - 23/04/2026",
    topProduct: {
      id: "P1",
      name: "Ezy Storage 37L Flexi Laundry Basket - White",
      count: 6,
    },
  });
});

test("deduplicates multiple entries and same-customer same-day orders while applying cancellations", () => {
  const products = [
    { id: "P1", name: "Hammer" },
    { id: "P2", name: "BBQ" },
  ];

  const orders = [
    {
      orderId: "O1",
      customerId: "C1",
      date: "21/04/2026",
      status: "completed",
      entries: [
        { id: "P1", quantity: 2 },
        { id: "P1", quantity: 5 },
        { id: "P2", quantity: 1 },
      ],
    },
    {
      orderId: "O2",
      customerId: "C2",
      date: "21/04/2026",
      status: "completed",
      entries: [{ id: "P1", quantity: 1 }],
    },
    {
      orderId: "O1",
      customerId: "C1",
      date: "22/04/2026",
      status: "cancelled",
    },
  ];

  const result = computeResultsFromData(products, orders, "23/04/2026");

  assert.deepEqual(result.dailyResults, [
    {
      date: "21/04/2026",
      topProduct: {
        id: "P1",
        name: "Hammer",
        count: 1,
      },
    },
  ]);

  assert.deepEqual(result.period.topProduct, {
    id: "P1",
    name: "Hammer",
    count: 1,
  });
});

test("uses alphabetical ordering when counts tie", () => {
  const products = [
    { id: "P1", name: "Hammer" },
    { id: "P2", name: "BBQ" },
  ];

  const orders = [
    {
      orderId: "O1",
      customerId: "C1",
      date: "21/04/2026",
      status: "completed",
      entries: [{ id: "P1", quantity: 1 }, { id: "P2", quantity: 1 }],
    },
  ];

  const result = computeResultsFromData(products, orders, "23/04/2026");

  assert.equal(result.dailyResults[0].topProduct.name, "BBQ");
});
