// Experiment 4: Basic GraphQL API using express-graphql
const express = require("express");
const { graphqlHTTP } = require("express-graphql");
const { buildSchema } = require("graphql");

const app = express();

const schema = buildSchema(`
  type Query {
    hello: String
    student(id: Int!): Student
  }

  type Student {
    id: Int
    name: String
    course: String
  }
`);

const students = [
  { id: 1, name: "Palak", course: "B.Tech CSE" },
  { id: 2, name: "Aman", course: "B.Tech IT" }
];

const root = {
  hello: () => "Hello Students",
  student: ({ id }) => students.find((student) => student.id === id) || null
};

app.use("/graphql", graphqlHTTP({
  schema,
  rootValue: root,
  graphiql: true
}));

app.listen(4000, () => {
  console.log("GraphQL server: http://localhost:4000/graphql");
});