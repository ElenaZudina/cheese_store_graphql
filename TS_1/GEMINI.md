# Project Overview

This is a simple drawing application built with a TypeScript and Express backend, and a frontend made with HTML, CSS, and TypeScript.

The application allows users to draw on a canvas, save their drawings with a title, and view them in a gallery. Users can also delete individual drawings or clear the entire gallery.

## Building and Running

1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Build the project:**
    This will compile the TypeScript source files from `src/` into JavaScript files in `public/js/`.
    ```bash
    npm run build
    ```

3.  **Run the server:**
    This will start the Express server on `http://localhost:3000`.
    ```bash
    npm start
    ```

## Project Structure

-   `src/app.ts`: Frontend TypeScript code that manages the canvas, drawing logic, and communication with the backend.
-   `src/server.ts`: Backend Express server that handles saving, listing, and deleting drawings.
-   `public/`: Contains the frontend assets (HTML, CSS, and compiled JavaScript).
-   `public/img/`: Directory where the saved drawings are stored.
-   `package.json`: Defines project scripts and dependencies.
-   `tsconfig.json`: Configuration for the TypeScript compiler.

## Development Conventions

-   Backend code is written in TypeScript and located in the `src` directory.
-   The backend is an Express application that provides a RESTful API for managing drawings.
-   Frontend code is written in TypeScript and located in `src/app.ts`. It is compiled to `public/js/app.js`.
-   The server is responsible for serving the static frontend files and handling API requests.
-   Drawings are saved as PNG files in the `public/img/` directory.
