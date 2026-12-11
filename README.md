
# MERN-FSD – User Management CRUD API

## Project Description

A REST API for managing user records using Node.js, Express.js, MongoDB and Mongoose.

## Technologies Used

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- bcryptjs
- dotenv
- Postman

## Installation

1. Clone the repository.
2. Open the project folder.
3. Install dependencies:

   npm install

4. Create a .env file:

   PORT=5000
   MONGO_URI=your_mongodb_connection_string

5. Start the development server:

   npm run dev

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /health | Health check |
| POST | /api/users | Create user |
| GET | /api/users | Get all users |
| GET | /api/users/:id | Get user by ID |
| PATCH | /api/users/:id | Update user |
| DELETE | /api/users/:id | Delete user |

## User Fields

- name: Required string
- email: Required, unique and valid email
- password: Required and bcrypt hashed
- age: Required, minimum 18
- role: USER or ADMIN, default USER

## Security

- Passwords are hashed using bcryptjs.
- Passwords are never returned in API responses.
- Environment variables are used for database credentials.

## Architecture

Routes → Controller → Service → Model → MongoDB

Errors are handled using centralized error middleware.
