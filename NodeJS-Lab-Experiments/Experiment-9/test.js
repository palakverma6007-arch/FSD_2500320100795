const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("./app");

let mongo, id;
const payload = { name: "Demo Student", age: 20, course: "CSE" };
before(async () => {
  // The database is temporary and never uses the student's personal MongoDB records.
  mongo = await MongoMemoryServer.create({ binary: { version: "7.0.24" } });
  await mongoose.connect(mongo.getUri());
});
after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

test("POST creates a valid MongoDB record", async () => {
  const r = await request(app).post("/students").send(payload).expect(201);
  id = r.body._id;
  assert.equal(r.body.name, payload.name);
  assert.match(id, /^[0-9a-f]{24}$/);
});
test("GET retrieves persisted students", async () => {
  const r = await request(app).get("/students").expect(200);
  assert.equal(r.body.length, 1);
  assert.equal(r.body[0]._id, id);
});
test("PUT updates the existing object", async () => {
  const r = await request(app).put("/students/" + id)
    .send({ ...payload, age: 21 }).expect(200);
  assert.equal(r.body.age, 21);
  assert.equal(r.body._id, id);
});
test("bad fields and malformed IDs return 400", async () => {
  await request(app).post("/students").send({ ...payload, age: -1 }).expect(400);
  await request(app).put("/students/not-an-id").send(payload).expect(400);
});
test("DELETE removes the record", async () => {
  await request(app).delete("/students/" + id).expect(200);
  const r = await request(app).get("/students").expect(200);
  assert.equal(r.body.length, 0);
});
test("missing records return 404", async () => {
  await request(app).delete("/students/" + id).expect(404);
  await request(app).put("/students/" + id).send(payload).expect(404);
});
