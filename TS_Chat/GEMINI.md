# Project Overview

This is a simple real-time chat application built with **TypeScript**, **Express**, and **Socket.io**. It follows a Model-View-Controller (MVC) architectural pattern. The front-end is served from the `public` directory, and the back-end logic is in the `src` directory.

## Building and Running

### Install Dependencies

```bash
npm install
```

### Development Mode

To run the application in development mode with hot-reloading:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

### Production Mode

To build and run the application in production mode:

```bash
npm run build
npm start
```

## Development Conventions

*   **TypeScript:** The back-end code is written in TypeScript.
*   **MVC Pattern:** The code is structured into `models`, `controllers`, and `services` directories.
*   **Linting/Formatting:** (TODO: Add information about linting and formatting if it can be determined from configuration files).
*   **Testing:** The `package.json` file includes a `test` script that runs `jest`. (TODO: Add more details about the testing strategy if test files are found).
