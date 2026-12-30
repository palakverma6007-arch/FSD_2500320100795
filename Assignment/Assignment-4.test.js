// Test the GraphQL schema, its nested resolvers and booking lifecycle.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { graphql } = require("graphql");
const { createBookingService } = require("./Assignment-4");

const book = `mutation Book($input: BookingInput!) {
  bookTicket(input: $input) {
    pnr seatClass status train { id trainNumber availableSeats }
    passenger { id name age bookings { pnr } }
  }
}`;
const cancel = `mutation Cancel($pnr: ID!) {
  cancelTicket(pnr: $pnr) { pnr status train { availableSeats } }
}`;

function runner() {
  const service = createBookingService();
  return (source, variableValues) => graphql({ ...service, source, variableValues });
}
function input(trainId = "T1", passengerId = "P1", seatClass = "AC_3") {
  return { input: { trainId, passengerId, seatClass } };
}

test("route search returns matching trains case-insensitively with live seats", async () => {
  const run = runner();
  const result = await run('{ searchTrains(source: " delhi ", destination: "MUMBAI") { id availableSeats } }');
  assert.equal(result.errors, undefined);
  assert.deepEqual(result.data.searchTrains.map(train => train.id), ["T1", "T2"]);
  assert.equal(result.data.searchTrains[0].availableSeats, 2);
});

test("booking decrements seats, creates unique PNR, and resolves nested relations", async () => {
  const run = runner();
  const first = await run(book, input());
  assert.equal(first.errors, undefined);
  const booking = first.data.bookTicket;
  assert.equal(booking.status, "CONFIRMED");
  assert.equal(booking.seatClass, "AC_3");
  assert.equal(booking.train.availableSeats, 1);
  assert.equal(booking.passenger.id, "P1");
  assert.equal(booking.passenger.bookings[0].pnr, booking.pnr);
  const second = await run(book, input("T1", "P2", "SLEEPER"));
  assert.equal(second.errors, undefined);
  assert.notEqual(second.data.bookTicket.pnr, booking.pnr);
  assert.equal(second.data.bookTicket.train.availableSeats, 0);
  const found = await run('query ($pnr: ID!) { bookingByPNR(pnr: $pnr) { pnr train { availableSeats } passenger { name } } }', { pnr: booking.pnr });
  assert.equal(found.data.bookingByPNR.pnr, booking.pnr);
  assert.equal(found.data.bookingByPNR.train.availableSeats, 0);
});

test("overbooking is rejected and seat capacity is not negative", async () => {
  const run = runner();
  await run(book, input("T2"));
  const rejected = await run(book, input("T2", "P2"));
  assert.equal(rejected.errors[0].extensions.code, "NO_SEATS_AVAILABLE");
  const query = await run("{ trains { id availableSeats } }");
  assert.equal(query.data.trains.find(train => train.id === "T2").availableSeats, 0);
});

test("cancel restores exactly one seat and retains cancelled booking", async () => {
  const run = runner();
  const result = await run(book, input("T2"));
  const { pnr } = result.data.bookTicket;
  const cancelled = await run(cancel, { pnr });
  assert.equal(cancelled.errors, undefined);
  assert.equal(cancelled.data.cancelTicket.status, "CANCELLED");
  assert.equal(cancelled.data.cancelTicket.train.availableSeats, 1);
  const duplicate = await run(cancel, { pnr });
  assert.equal(duplicate.errors[0].extensions.code, "ALREADY_CANCELLED");
  const query = await run('query ($pnr: ID!) { bookingByPNR(pnr: $pnr) { status train { availableSeats } } }', { pnr });
  assert.equal(query.data.bookingByPNR.status, "CANCELLED");
  assert.equal(query.data.bookingByPNR.train.availableSeats, 1);
});

test("invalid IDs, unknown PNR, and seat enum are rejected", async () => {
  const run = runner();
  assert.equal((await run(book, input("not-found"))).errors[0].extensions.code, "TRAIN_NOT_FOUND");
  assert.equal((await run(book, input("T1", "missing"))).errors[0].extensions.code, "PASSENGER_NOT_FOUND");
  assert.equal((await run(cancel, { pnr: "missing" })).errors[0].extensions.code, "BOOKING_NOT_FOUND");
  assert.equal((await run(book, input("T1", "P1", "INVALID"))).errors.length, 1);
});

test("Express HTTP endpoint provides GraphiQL and responds to a GraphQL search", async () => {
  const request = require("supertest");
  const { createApp } = require("./Assignment-4");
  const app = createApp();
  const redirect = await request(app).get("/").expect(302);
  assert.equal(redirect.headers.location, "/graphql");
  const ui = await request(app).get("/graphql").set("Accept", "text/html").expect(200);
  assert.match(ui.text, /GraphiQL/);
  const result = await request(app).post("/graphql")
    .send({ query: '{ searchTrains(source:"Delhi", destination:"Mumbai") { id availableSeats } }' })
    .expect(200);
  assert.equal(result.body.errors, undefined);
  assert.equal(result.body.data.searchTrains.length, 2);
});
