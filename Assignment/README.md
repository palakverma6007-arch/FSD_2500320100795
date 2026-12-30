# FSD Assignments 1–5

Five independent practice assignments prepared with AI-assisted coding support for learning and review. Run and understand each implementation before presenting it. No real student, passenger or book records are included.

## Setup (Assignments 1–4)
Install Node.js 22+ and run `npm ci` in this Assignment folder.

| Assignment | Command | Local URL | Features |
|---|---|---|---|
| 1 — Product management | `npm run assignment1` | http://localhost:3101/products | Product CRUD, ID lookup, category filter |
| 2 — Library management | `npm run assignment2` | http://localhost:3002 | Book CRUD from web interface |
| 3 — Custom header server | `npm run assignment3` | http://localhost:3103 | Plain text, HTML, JSON, custom headers, 404 |
| 4 — Railway GraphQL | `npm run assignment4` | http://localhost:3004/graphql | Train search, bookings, nested objects, seat validation and cancellation |
| 5 — Student records | See [Assignment 5](Assignment-5/) | MongoDB REST API | Persistent records, unique emails, min-age filter |

Assignments 1, 2 and 4 use fictional in-memory sample data (reset on restart). Assignment 5 uses a real MongoDB database. Stop each server with Ctrl+C. Run `npm test` for automated checks of assignments 1–4.

## Assignment 1 API
- GET /products and GET /products/:id
- POST /products (201)
- PUT /products/:id, DELETE /products/:id
- GET /products/category/:category

Example JSON: `{"name":"Pen","category":"Stationery","price":10,"quantity":5}`.
Invalid inputs return 400; unknown IDs/categories return 404.

## Assignment 2 web page
Open the local URL in a browser. Add books with the form, edit and save existing books, or remove them. The browser JavaScript sends GET, POST, PUT, and DELETE requests to the Express backend. No Postman needed.

## Assignment 3 routes
GET / returns a text greeting, GET /about serves HTML plus custom/cache headers, GET /info serves JSON containing server and request metadata. Unmatched methods/routes return 404.

## Assignment 4 GraphiQL
Open /graphql. Sample search:
```graphql
{ searchTrains(source:"Delhi", destination:"Mumbai") { id trainNumber name availableSeats } }
```
Use the schema panel to see the input type and available fields. Book and cancel a fictional ticket to observe the changing availableSeats. GraphQL uses nested objects and validates sold-out and canceled tickets.

## Assignment 5
See the dedicated README for MongoDB configuration and all five routes. Real .env files must not be committed.
