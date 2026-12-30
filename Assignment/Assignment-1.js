// Assignment 1: Product Management REST API
const express = require("express");

function createApp(initialProducts = [
  { id: 1, name: "Notebook", category: "Stationery", price: 80, quantity: 25 },
  { id: 2, name: "Desk Lamp", category: "Electronics", price: 799, quantity: 8 }
]) {
  const app = express();
  app.use(express.json({ limit: "16kb" }));
  const products = initialProducts.map(p => ({ ...p }));
  let nextId = Math.max(0, ...products.map(p => p.id)) + 1;
  const notFound = res => res.status(404).json({ message: "Product ID not found" });
  const find = id => products.find(p => String(p.id) === id);

  function validate(body, existing = {}) {
    const input = { ...existing };
    for (const field of ["name", "category", "price", "quantity"]) {
      if (Object.hasOwn(body || {}, field)) input[field] = body[field];
    }
    if (typeof input.name !== "string" || !input.name.trim() ||
        typeof input.category !== "string" || !input.category.trim() ||
        typeof input.price !== "number" || !Number.isFinite(input.price) || input.price < 0 ||
        !Number.isInteger(input.quantity) || input.quantity < 0) return null;
    return { name: input.name.trim(), category: input.category.trim(),
      price: input.price, quantity: input.quantity };
  }

  app.get("/products", (req, res) => res.json(products));
  app.get("/products/category/:category", (req, res) => {
    const list = products.filter(p => p.category.toLowerCase() === req.params.category.toLowerCase());
    if (!list.length) return res.status(404).json({ message: "Product category not found" });
    res.json(list);
  });
  app.get("/products/:id", (req, res) => {
    const product = find(req.params.id);
    product ? res.json(product) : notFound(res);
  });
  app.post("/products", (req, res) => {
    const fields = validate(req.body);
    if (!fields) return res.status(400).json({ message: "Provide name, category, nonnegative price and integer quantity" });
    const newProduct = { id: nextId++, ...fields };
    products.push(newProduct);
    res.status(201).json(newProduct);
  });
  app.put("/products/:id", (req, res) => {
    const product = find(req.params.id);
    if (!product) return notFound(res);
    const fields = validate(req.body, product);
    if (!fields) return res.status(400).json({ message: "Invalid name, category, price or quantity" });
    Object.assign(product, fields);
    res.json(product);
  });
  app.delete("/products/:id", (req, res) => {
    const index = products.findIndex(p => String(p.id) === req.params.id);
    if (index < 0) return notFound(res);
    res.json({ message: "Product deleted", product: products.splice(index, 1)[0] });
  });
  app.use((req, res) => res.status(404).json({ message: "Route not found" }));
  app.use((error, req, res, next) => res.status(error.status === 413 ? 413 : 400).json({ message: "Invalid request body" }));
  return app;
}
if (require.main === module) {
  const port = Number(process.env.PORT || 3101);
  createApp().listen(port, "127.0.0.1", () => console.log("Product API: http://localhost:" + port + "/products"));
}
module.exports = { createApp };
