# Assignment 5 — Student Records REST API with MongoDB

An Express and Mongoose API for persistent student records with a unique email, schema validation and CRUD operations.

## Setup

1. Install Node.js 22+ and MongoDB Community Server, or create a MongoDB Atlas database.
2. Open this folder in your terminal and run `npm ci`.
3. Copy `.env.example` to `.env` and set the connection URI; never commit your actual URI or credentials.
4. Start MongoDB and run `npm start`.

The API runs locally at `http://localhost:8005`. MongoDB defaults to the isolated `studentRecordsDB` database.

## Data model

| Field | Type | Validation |
|---|---|---|
| name | String | Required |
| email | String | Required, unique, normalized to lowercase |
| age | Number | Required, integer, minimum 18 |
| course | String | Required |
| enrollmentDate | Date | Defaults to current date |

## API

| Method | Route | Result |
|---|---|---|
| POST | /students | Create record (201) |
| GET | /students | List all records (200) |
| GET | /students?minAge=20 | Filter by minimum age (200) |
| GET | /students/:id | Retrieve a single record (200) |
| PUT | /students/:id | Update supplied fields with `$set` (200) |
| DELETE | /students/:id | Delete record (200) |

Malformed IDs, invalid input and duplicate emails return 400. Valid IDs that do not exist return 404. The database enforces a unique email index.

### Try the API

Use Postman with JSON body, or curl:

```sh
curl -X POST http://localhost:8005/students -H "Content-Type: application/json" -d '{"name":"Demo Student","email":"demo@student.test","age":20,"course":"CSE"}'
curl 'http://localhost:8005/students?minAge=20'
curl http://localhost:8005/students/REPLACE_WITH_RETURNED_ID
curl -X PUT http://localhost:8005/students/REPLACE_WITH_RETURNED_ID -H "Content-Type: application/json" -d '{"age":21}'
curl -X DELETE http://localhost:8005/students/REPLACE_WITH_RETURNED_ID
```

## Architecture

- `config/db.js`: connection and unique-index initialization.
- `models/Student.js`: schema.
- `controllers/studentController.js`: validation and CRUD logic.
- `routes/studentRoutes.js`: request routing.
- `server.js`: Express application and startup.
- `test.js`: integration tests using a temporary real MongoDB process.

Run `npm test` for database integration checks (the first run downloads MongoDB). The API is a local demonstration, not a deployed production service; authentication and authorization would be required before exposing sensitive real student records.

**Learning note:** This implementation was prepared with AI assistance for practice. Run it and explain the schema, unique index, validation, routes, controllers and update operation before presenting.
