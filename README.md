# Brand Stock System

A REST API for managing fashion brands and their product stock, with user registration, JWT authentication and role-based permissions.

## Tech stack

Node.js, Express 5, MongoDB with Mongoose, Joi, JSON Web Tokens, bcryptjs, and the built-in Node.js test runner.

## Features

- CRUD for brands and products, with stock tracked by size, color and quantity
- Registration and login, with passwords hashed using bcrypt
- Three roles: `user`, `creator` and `admin`
- Request validation with Joi and centralized error handling
- Unit and integration tests that run without a database

## Getting started

Requires a recent Node.js version and a MongoDB database.

```bash
git clone https://github.com/eiti3453575/brand-stock-system.git
cd brand-stock-system/server
npm install
cp .env.example .env   # then fill in your own values
npm run dev
```

The server runs on `http://localhost:5000` by default.

Run the tests:

```bash
npm test
```

## API

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/api/users/register` | Public |
| POST | `/api/users/login` | Public |
| GET | `/api/brands`, `/api/brands/:id` | Public |
| POST | `/api/brands` | creator, admin |
| PUT | `/api/brands/:id` | creator, admin |
| DELETE | `/api/brands/:id` | admin |
| GET | `/api/products`, `/api/products/:id` | Public |
| POST | `/api/products` | creator, admin |
| PUT | `/api/products/:id` | creator, admin |
| DELETE | `/api/products/:id` | admin |

Protected endpoints expect an `Authorization: Bearer <token>` header. New users get the `user` role; other roles are set directly in the database.

## Project structure

```
server/
  config/        environment variables
  controllers/   request handling
  middlewares/   auth, roles, validation, errors
  models/        Mongoose schemas
  routes/        API routes
  tests/         unit and integration tests
  validations/   Joi schemas
```

## Authors

Built as a joint study project by Eiti Lustig and Mimi Goldberg.
