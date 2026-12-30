// Assignment 4: Railway Ticket Booking GraphQL API
// This classroom example stores fictional trains, passengers and bookings in memory.
const express = require("express");
const { graphqlHTTP } = require("express-graphql");
const { buildSchema, GraphQLError } = require("graphql");
const { randomBytes } = require("node:crypto");

const schema = buildSchema(`
  enum SeatClass { SLEEPER AC_3 AC_2 }
  enum BookingStatus { CONFIRMED CANCELLED }

  type Train {
    id: ID!
    trainNumber: String!
    name: String!
    source: String!
    destination: String!
    availableSeats: Int!
  }

  type Passenger {
    id: ID!
    name: String!
    age: Int!
    bookings: [Booking!]!
  }

  type Booking {
    pnr: ID!
    train: Train!
    passenger: Passenger!
    seatClass: SeatClass!
    status: BookingStatus!
  }

  input BookingInput {
    trainId: ID!
    passengerId: ID!
    seatClass: SeatClass!
  }

  type Query {
    trains: [Train!]!
    passengers: [Passenger!]!
    searchTrains(source: String!, destination: String!): [Train!]!
    bookingByPNR(pnr: ID!): Booking
  }

  type Mutation {
    bookTicket(input: BookingInput!): Booking!
    cancelTicket(pnr: ID!): Booking!
  }
`);

function bookingError(message, code) {
  return new GraphQLError(message, undefined, undefined, undefined, undefined, undefined, { code });
}

function normalizeLocation(value) {
  return value.trim().toLowerCase();
}

function createBookingService() {
  // These examples are not real railway availability or personal records.
  const trains = [
    { id: "T1", trainNumber: "DEMO101", name: "Capital Express", source: "Delhi", destination: "Mumbai", availableSeats: 2 },
    { id: "T2", trainNumber: "DEMO102", name: "City Link", source: "Delhi", destination: "Mumbai", availableSeats: 1 },
    { id: "T3", trainNumber: "DEMO103", name: "Southern Express", source: "Mumbai", destination: "Chennai", availableSeats: 0 }
  ];
  const passengers = [
    { id: "P1", name: "Sample Passenger A", age: 21 },
    { id: "P2", name: "Sample Passenger B", age: 25 }
  ];
  const bookings = new Map();

  function resolvePassenger(passenger) {
    return {
      ...passenger,
      bookings: () => Array.from(bookings.values())
        .filter(booking => booking.passengerId === passenger.id)
        .map(resolveBooking)
    };
  }

  function resolveBooking(booking) {
    return {
      pnr: booking.pnr,
      train: () => trains.find(train => train.id === booking.trainId),
      passenger: () => resolvePassenger(passengers.find(passenger => passenger.id === booking.passengerId)),
      seatClass: booking.seatClass,
      status: booking.status
    };
  }

  function newPNR() {
    let pnr;
    // Collision check keeps PNR unique for the lifetime of this process.
    do {
      pnr = randomBytes(5).toString("hex").toUpperCase();
    } while (bookings.has(pnr));
    return pnr;
  }

  const rootValue = {
    trains: () => trains,
    passengers: () => passengers.map(resolvePassenger),
    searchTrains: ({ source, destination }) => {
      const from = normalizeLocation(source);
      const to = normalizeLocation(destination);
      if (!from || !to) {
        throw bookingError("Source and destination must not be empty.", "INVALID_ROUTE");
      }
      return trains.filter(train =>
        normalizeLocation(train.source) === from && normalizeLocation(train.destination) === to
      );
    },
    bookingByPNR: ({ pnr }) => {
      const booking = bookings.get(pnr);
      if (!booking) throw bookingError("Booking not found for PNR: " + pnr, "BOOKING_NOT_FOUND");
      return resolveBooking(booking);
    },
    bookTicket: ({ input }) => {
      const train = trains.find(item => item.id === input.trainId);
      const passenger = passengers.find(item => item.id === input.passengerId);
      if (!train) throw bookingError("Train not found.", "TRAIN_NOT_FOUND");
      if (!passenger) throw bookingError("Passenger not found.", "PASSENGER_NOT_FOUND");
      if (train.availableSeats <= 0) {
        throw bookingError("No seats available on this train.", "NO_SEATS_AVAILABLE");
      }

      const booking = {
        pnr: newPNR(),
        trainId: train.id,
        passengerId: passenger.id,
        seatClass: input.seatClass,
        status: "CONFIRMED"
      };
      bookings.set(booking.pnr, booking);
      train.availableSeats -= 1;
      return resolveBooking(booking);
    },
    cancelTicket: ({ pnr }) => {
      const booking = bookings.get(pnr);
      if (!booking) throw bookingError("Booking not found for PNR: " + pnr, "BOOKING_NOT_FOUND");
      if (booking.status === "CANCELLED") {
        throw bookingError("Booking has already been cancelled.", "ALREADY_CANCELLED");
      }
      const train = trains.find(item => item.id === booking.trainId);
      booking.status = "CANCELLED";
      train.availableSeats += 1;
      return resolveBooking(booking);
    }
  };
  return { schema, rootValue };
}

function createApp() {
  const app = express();
  const service = createBookingService();
  app.get("/", (req, res) => res.redirect("/graphql"));
  app.use("/graphql", graphqlHTTP({
    schema: service.schema,
    rootValue: service.rootValue,
    graphiql: true
  }));
  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3004);
  createApp().listen(port, "127.0.0.1", () => {
    console.log("Railway Booking GraphQL API: http://localhost:" + port + "/graphql");
  });
}

module.exports = { createApp, createBookingService };
