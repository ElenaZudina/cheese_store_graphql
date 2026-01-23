# Project Overview

This is a "Tour Shop" web application built with Node.js and Express. It serves as a simple management system for tours, providing both a web interface for users and a RESTful API for programmatic access. The application uses a MySQL database via the Sequelize ORM, and EJS for server-side templating. Authentication is handled through sessions, with distinct roles for regular users and administrators.

The project is well-structured, with a clear separation of concerns:
- `app.js`: The main entry point, responsible for configuring the Express application, middleware, and routing.
- `config/`: Contains database configuration.
- `controllers/`: Holds the business logic for both the web and API routes.
- `middleware/`: Includes authentication middleware.
- `models/`: Defines the Sequelize data models and handles database initialization.
- `routes/`: Defines the web and API routes.
- `views/`: Contains the EJS templates for the web interface.
- `public/`: Stores static assets like CSS and images.
- `swagger.json`: Provides an OpenAPI specification for the REST API.

# Building and Running

## Prerequisites

- Node.js
- MySQL

## Setup

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Configure Environment:**
   Create a `.env` file in the project root and add the following variables, adjusting as necessary:
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASS=
   DB_NAME=MyTour
   SESSION_SECRET=your_session_secret
   PORT=3000
   ADMIN_DEFAULT_PASSWORD=123
   USER_DEFAULT_PASSWORD=123
   ```
   The application will automatically create the database if it does not exist.

## Running the Application

- **Production Mode:**
  ```bash
  npm start
  ```

- **Development Mode (with auto-restarting):**
  ```bash
  npm run dev
  ```

The application will be available at `http://localhost:3000`.

## Testing

The project is set up to use Jest for testing.
```bash
npm test
```

# Development Conventions

## API

The project exposes a REST API for managing products. API documentation is available via Swagger UI at `http://localhost:3000/api-docs`. The API routes are defined in `routes/api.js` and implemented in `controllers/productApiController.js`. Some API endpoints require administrator privileges.

## Authentication

Authentication is session-based. The `middleware/auth.js` file contains middleware to protect routes, requiring users to be logged in (`requireAuth`) or to be an administrator (`requireAdmin`).

## Database

The project uses Sequelize as an ORM for MySQL. Data models are defined in the `models/` directory. The `models/index.js` file is responsible for initializing the database and models, and can create initial data for demonstration purposes.

## Code Style

The codebase is written in JavaScript (ES6+). It follows a consistent style, with clear separation of concerns. There is no linter configured, but the code is clean and readable.
