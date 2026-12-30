const { test } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { createApp } = require("./Assignment-1");
test("Product CRUD, category filtering and missing IDs", async () => {
  const api = request(createApp());
  assert.equal((await api.get("/products").expect(200)).body.length, 2);
  const p = (await api.post("/products").send({ name: "Pen", category: "Stationery", price: 10, quantity: 5 }).expect(201)).body;
  assert.equal((await api.get("/products/" + p.id).expect(200)).body.name, "Pen");
  assert.equal((await api.put("/products/" + p.id).send({ quantity: 7 }).expect(200)).body.quantity, 7);
  assert.equal((await api.get("/products/category/stationery").expect(200)).body.length, 2);
  await api.get("/products/category/missing").expect(404);
  await api.post("/products").send({ name: "Missing fields" }).expect(400);
  await api.put("/products/" + p.id).send({ price: -1 }).expect(400);
  await api.delete("/products/" + p.id).expect(200);
  await api.get("/products/" + p.id).expect(404);
});
