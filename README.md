# Event Registration System Backend

A simple Express.js backend for managing events, user registrations, and registration management.

## Features

- Event listing and event detail endpoints
- User registration and login
- Register for events tied to users and events
- View and cancel registrations
- Admin-style event management through API

## Setup

1. Copy `.env.example` to `.env`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm run dev
   ```

4. Seed sample data (optional):
   ```bash
   npm run seed
   ```

## API Endpoints

- `POST /api/auth/register` - create a user
- `POST /api/auth/login` - user login
- `GET /api/events` - list all events
- `GET /api/events/:id` - view event details
- `POST /api/registrations` - register for an event
- `GET /api/registrations` - list current user registrations
- `DELETE /api/registrations/:id` - cancel a registration

## Notes

- This backend uses MongoDB by default, but falls back to an in-memory MongoDB instance if local MongoDB is unavailable.
- Use the `Authorization: Bearer <token>` header for protected routes.
