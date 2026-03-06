# Express Movie Rental API

TypeScript + Express + MongoDB REST API for a movie rental system.

## Stack

- Node.js
- Express 4
- TypeScript
- Mongoose
- Joi
- JWT auth
- Jest + Supertest
- `mongodb-memory-server` for isolated test DB

## Project Structure

```text
.
|- jest.config.js
|- nodemon.json
|- package.json
|- tsconfig.json
`- src/
   |- index.ts
   |- startup/
   |  |- config.ts
   |  |- db.ts
   |  `- logging.ts
   |- middleware/
   |  |- admin.ts
   |  |- auth.ts
   |  |- error.ts
   |  |- validate.ts
   |  `- validateObjectId.ts
   |- models/
   |  |- customer.ts
   |  |- genre.ts
   |  |- movie.ts
   |  |- rental.ts
   |  `- user.ts
   |- routes/
   |  |- auth.ts
   |  |- customers.ts
   |  |- genres.ts
   |  |- home.ts
   |  |- index.ts
   |  |- movies.ts
   |  |- rentals.ts
   |  |- returns.ts
   |  `- users.ts
   |- tests/
   |  |- setup.ts
   |  |- integration/
   |  |  |- auth.test.ts
   |  |  |- genres.test.ts
   |  |  `- returns.test.ts
   |  `- unit/
   |     |- middleware/
   |     |  `- auth.test.ts
   |     `- models/
   |        `- user.test.ts
   `- types/
      `- express.d.ts
```

## Prerequisites

- Node.js 18+
- npm
- MongoDB connection string for local/dev run

## Installation

```bash
npm install
```

## Environment Variables

Create a `.env` file in the project root:

```env
PORT=3000
NODE_ENV=development
JWT_SECRET_KEY=your_jwt_secret
DB_CONNECTION_STRING=your_mongodb_uri
```

Notes:

- `JWT_SECRET_KEY` is required, otherwise app startup fails.
- `DB_CONNECTION_STRING` is required for app runtime DB connection and MongoDB log transport.
- Tests do not require a real Mongo URI; they use in-memory MongoDB via `src/tests/setup.ts`.

## Running the App

- Development (nodemon):

```bash
npm run dev
```

- Start once:

```bash
npm start
```

Base URL:

- `http://localhost:3000/api`

## Scripts

- `npm run dev` -> run app with nodemon
- `npm start` -> run app with `ts-node`
- `npm run test` -> run all tests once (verbose, in-band)
- `npm run test:watch` -> run tests in watch mode
- `npm run lint` -> eslint
- `npm run format` -> prettier

## API Routes

All routes are mounted under `/api`.

- `GET /` -> health/welcome
- `POST /auth` -> login, returns JWT token
- `GET /users/me` -> current user (requires `x-auth-token`)
- `POST /users` -> register user
- `GET /genres`
- `GET /genres/:id`
- `POST /genres` -> requires auth + admin
- `PUT /genres/:id` -> requires auth + admin
- `DELETE /genres/:id` -> requires auth + admin
- `GET /movies`
- `GET /movies/:id`
- `POST /movies`
- `PUT /movies/:id`
- `DELETE /movies/:id`
- `GET /customers`
- `GET /customers/:id`
- `POST /customers`
- `PUT /customers/:id`
- `DELETE /customers/:id`
- `GET /rentals`
- `POST /rentals`
- `POST /returns` -> requires auth

## Auth Header

Protected endpoints use:

```http
x-auth-token: <jwt_token>
```

## Testing

Test setup is centralized in `src/tests/setup.ts`:

- starts `MongoMemoryServer`
- connects Mongoose to in-memory DB
- clears collections between tests
- disconnects/stops DB after tests

Run all tests:

```bash
npm run test
```

Run one file:

```bash
npx jest src/tests/integration/returns.test.ts --runInBand
```
