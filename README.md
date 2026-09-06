# Gym Management API

A REST API for managing gym users, memberships, classes, and bookings.

Built with Node.js, Express, and PostgreSQL, this project demonstrates
backend development, authentication, request validation, relational
data modeling, and API testing.

## Features

- User registration and login.
- JWT-based authentication.
- Password hashing with bcrypt.
- Role-based authorization for administrative operations.
- User, membership, class, and booking management.
- Request validation with express-validator.
- Security headers and request rate limiting.
- Centralized error handling and access logging.
- Health endpoint with database connectivity checks.
- Automated tests using Jest and Supertest.
- Postman collection for exploring the API.

## Tech Stack

- Node.js and Express 5
- PostgreSQL and Sequelize
- JSON Web Tokens and bcrypt
- Helmet, CORS, and express-rate-limit
- Jest and Supertest
- Docker Compose for the PostgreSQL database

## Project Structure

```text
src/
├── config/        # Database configuration
├── controllers/   # Request handling
├── middlewares/   # Authentication, validation, and errors
├── models/        # Sequelize models and relationships
├── routes/        # API routes
├── tests/         # Automated API tests
├── postman/       # Postman collection
└── utils/         # Shared utilities

app.js             # Express application and middleware
server.js          # Database initialization and server startup
seed.js            # Initial administrator setup
docker-compose.yml # PostgreSQL development service
```

## Getting Started

### Requirements

- Node.js and npm
- Docker with Docker Compose, or a local PostgreSQL instance

### Installation

```bash
git clone https://github.com/Dayron-Encarnacion-Arias/API-Gym-Management.git
cd API-Gym-Management
npm install
```

Copy `.env.example` to `.env`.

On PowerShell:

```powershell
Copy-Item .env.example .env
```

Configure the database connection and authentication settings:

- `PORT`
- `DB_HOST`
- `DB_PORT`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

Replace the example JWT secret and administrator password with your own values.
Keep `.env` out of version control.

### Start the Database

```bash
docker compose up -d postgres
```

The Compose configuration starts PostgreSQL only.
Run the Node.js API separately.

### Start the API

```bash
npm run dev
```

For normal execution:

```bash
npm start
```

By default, the API runs at `http://localhost:3000`.

Startup connects to PostgreSQL, synchronizes the Sequelize models,
and runs the administrator seed routine.

## API Overview

| Base Path | Purpose |
|-----------|---------|
| `/health` | Application and database health |
| `/api/auth` | Registration and login |
| `/api/users` | User management |
| `/api/memberships` | Membership management |
| `/api/classes` | Gym class management |
| `/api/bookings` | Booking management |

Protected endpoints require:

```http
Authorization: Bearer YOUR_TOKEN
```

Access requirements vary by endpoint; administrative operations use role checks.

## Postman

Import the collection from:

```text
src/postman/gym-management-api.postman_collection.json
```

## Testing

The current tests cover health checks, registration, and login.

IMPORTANT: The test setup uses `sequelize.sync({ force: true })`,
which drops and recreates tables in the configured database.

Create a separate PostgreSQL test database and point the test process
to it before running the suite. Never use a database containing data
you want to preserve.

Example in PowerShell, after creating `gym_management_test`:

```powershell
$env:DB_NAME = "gym_management_test"
npm test
Remove-Item Env:DB_NAME
```

## Possible Improvements

- Expand tests for authorization and booking workflows.
- Add OpenAPI documentation.
- Introduce versioned database migrations.
- Add a Docker image for the API.
- Add continuous integration.

## Author

Dayron Encarnación Arias
