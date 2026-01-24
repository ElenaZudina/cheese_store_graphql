### Project Overview
This project is a "World of Cheese" store application built with Node.js, Express, and GraphQL. It follows a server-side rendering approach for the main page (`index.html`) and uses client-side JavaScript to interact with a GraphQL API. Sequelize is used as an ORM to manage a MySQL database.

**Key Technologies:**
-   **Backend:** Node.js, Express.js, Express-GraphQL, GraphQL
-   **Database:** MySQL (via `mysql2` and `sequelize` ORM)
-   **Frontend:** HTML, CSS, JavaScript (client-side interaction with GraphQL API)
-   **Testing:** Jest

### Building and Running

**Prerequisites:**
-   Node.js and npm installed.
-   MySQL server running (with a user `root` and empty password, or update `config/database.js`).

**Installation:**
1.  Navigate to the project root directory.
2.  Install dependencies:
    ```bash
    npm install
    ```

**Database Setup:**
The application uses Sequelize to automatically synchronize models with the database on startup. Ensure your MySQL server is running and accessible with the credentials specified in `config/database.js`. The database `cheese_store` will be created if it doesn't exist.

**Populating with Test Data:**
To populate the database with sample cheese data, run the `setup.js` script:
```bash
node setup.js
```
**Note:** This script uses `sequelize.sync({ force: true })`, which will drop existing tables and recreate them, effectively resetting your database each time it's run. This is useful for development and testing.

**Running the Application:**
To start the development server:
```bash
node server.js
```
The server will typically run on `http://localhost:3000`.

**GraphQL Endpoint:**
The GraphQL API is available at `http://localhost:3000/graphql`. GraphiQL is enabled for easy testing of queries and mutations.

### Development Conventions

**Project Structure:**
-   `config/`: Database configuration.
-   `graphql/`: GraphQL schema definitions (types, queries, mutations).
-   `models/`: Sequelize model definitions.
-   `public/`: Static frontend assets (JavaScript, CSS, images).
-   `views/`: HTML template files.
-   `server.js`: Main application entry point.

**GraphQL API:**
The application uses a GraphQL API for all data operations (CRUD for cheeses). The schema defines `CheeseType`, `RootQuery` (for fetching cheeses), and `Mutation` (for adding, updating, and deleting cheeses).

**Client-Side Interaction:**
`public/app.js` handles all client-side logic, including making GraphQL requests to the backend, rendering cheese data, and managing UI interactions (add, edit, delete).

**Testing:**
The project uses `jest` for testing.
To run tests:
```bash
npm test
```
(Note: Currently, there are no test files provided in the directory structure.)