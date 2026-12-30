# Experiment 9 — Student REST API using Express and MongoDB

**Aim:** Create and test a REST API for student records stored in MongoDB.

## Setup
1. Install Node.js 22+ and MongoDB Community Server (or use MongoDB Atlas).
2. Open a terminal in this Experiment-9 folder.
3. Run `npm ci`.
4. Copy `.env.example` to `.env`; adjust the connection URI if needed.
5. Start MongoDB, then run `npm start`.

Base URL: `http://localhost:7000`. The server is local-only by default; keep credentials in .env.

| Method | Endpoint | Operation |
|---|---|---|
| POST | /students | Add a new student (201) |
| GET | /students | Retrieve all students (200) |
| PUT | /students/:id | Update student fields (200) |
| DELETE | /students/:id | Remove a student (200) |

Use Postman or curl. Select JSON body for POST and PUT:
```json
{"name":"Demo Student","age":20,"course":"CSE"}
```
Send POST to `/students`, copy its returned `_id`, then use that ID for PUT and DELETE. PUT expects all three fields. Invalid input/IDs return 400 and missing records return 404.

## Verification
Run `npm test` for six integration checks against a temporary real MongoDB process (first run needs a binary download). No existing database is modified.

## Learning note
The project was prepared with AI assistance for practice. Run the API and understand its models, routes and request flow before presenting it.
