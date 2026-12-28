# Student Management System

A full-stack student registration and management system built with React, Express, and PostgreSQL (Supabase).

## Features

- Login and logout with JWT stored in an httpOnly cookie
- Admin and staff roles. Only admins can delete students.
- Add, view, edit, and delete students
- Search and filter by name, ID, email, department, and year
- Duplicate prevention for student IDs and emails
- Pagination
- Dashboard with totals, department and year charts, and recent registrations
- CSV export

## Tech stack

- Frontend: React, Vite, React Router, Recharts
- Backend: Node.js, Express, pg, bcrypt, jsonwebtoken
- Database: PostgreSQL (Supabase free tier)

## Project structure

student-management/
├── client/        React app (Vite)
└── server/        Express API
    ├── db/schema.sql
    └── src/

## Setup

1. Create a free Supabase project and copy the Direct connection URI from Connect.
2. In server/, copy .env.example to .env and set DATABASE_URL and JWT_SECRET.
3. Run the schema in the Supabase SQL Editor using server/db/schema.sql.
4. Install and start the server:

cd server
npm install
npm run dev

5. In a second terminal, install and start the client:

cd client
npm install
npm run dev

6. Open http://localhost:5173

## Creating the first admin

Register a user through the API or the registration endpoint, then run this in the Supabase SQL Editor:

update users set role = 'admin' where email = 'your@email.com';

## Environment variables

server/.env
PORT=5000
DATABASE_URL=your Supabase connection string
JWT_SECRET=a long random string
CLIENT_URL=http://localhost:5173

Never commit .env. It is excluded by server/.gitignore.
