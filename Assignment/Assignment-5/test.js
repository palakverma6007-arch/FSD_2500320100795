const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const connectDB = require("./config/db");
const app = require("./server");

let mongo, id;
const first = { name: "Example Student", email: "example@student.test", age: 19, course: "CSE" };

before(async () => {
  // Tests use a separate temporary real MongoDB instance, not a user's database.
  mongo = await MongoMemoryServer.create({ binary: { version: "7.0.24" } });
  await connectDB(mongo.getUri());
});
after(async () => { await mongoose.disconnect(); await mongo?.stop(); });

test("POST creates a student with the expected schema and default enrollment date", async () => {
  const { body } = await request(app).post("/students").send(first).expect(201);
  id = body._id;
  assert.equal(body.email, first.email);
  assert.equal(body.age, first.age);
  assert.ok(!Number.isNaN(Date.parse(body.enrollmentDate)));
});
test("POST rejects duplicate case-insensitive email and invalid age", async () => {
  const duplicate = await request(app).post("/students").send({ ...first, email: first.email.toUpperCase() }).expect(400);
  assert.equal(duplicate.body.message, "Email already exists");
  await request(app).post("/students").send({ ...first, email: "minor@student.test", age: 17 }).expect(400);
});
test("GET uses minAge as a MongoDB filter and validates the query", async () => {
  await request(app).post("/students").send({ name: "Older Student", email: "older@student.test", age: 25, course: "IT" }).expect(201);
  const all = await request(app).get("/students").expect(200);
  assert.equal(all.body.length, 2);
  const filtered = await request(app).get("/students?minAge=20").expect(200);
  assert.deepEqual(filtered.body.map(s => s.name), ["Older Student"]);
  await request(app).get("/students?minAge=invalid").expect(400);
});
test("GET by ID retrieves the correct record, validates IDs and handles missing records", async () => {
  const r = await request(app).get("/students/" + id).expect(200);
  assert.equal(r.body.email, first.email);
  await request(app).get("/students/not-an-id").expect(400);
  await request(app).get("/students/" + new mongoose.Types.ObjectId()).expect(404);
});
test("PUT supports partial updates and enforces validation and uniqueness", async () => {
  const r = await request(app).put("/students/" + id).send({ age: 21 }).expect(200);
  assert.equal(r.body.name, first.name);
  assert.equal(r.body.age, 21);
  await request(app).put("/students/" + id).send({ age: 15 }).expect(400);
  await request(app).put("/students/" + id).send({ email: "OLDER@student.test" }).expect(400);
  await request(app).put("/students/" + id).send({ $set: { age: 30 } }).expect(400);
});
test("DELETE persists removal and returns 404 for a repeated deletion", async () => {
  await request(app).delete("/students/" + id).expect(200);
  await request(app).get("/students/" + id).expect(404);
  await request(app).delete("/students/" + id).expect(404);
});
