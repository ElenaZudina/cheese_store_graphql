# Project: TS Kanban TODO

## Project Overview

This project is a simple Kanban-style TODO web application built with TypeScript, HTML, and CSS. It allows users to manage tasks across different stages: "To do", "Work in progress", "Testing", and "Done". Key features include:

*   **Task Management:** Create new tasks with titles and priorities (low, medium, high).
*   **Kanban Board:** Tasks are displayed in columns corresponding to their status.
*   **Drag & Drop:** Users can drag and drop tasks between columns to change their status.
*   **Local Storage Persistence:** All tasks are automatically saved to the browser's `localStorage` and reloaded upon revisiting the application.
*   **Dynamic UI:** Tasks are rendered dynamically, and UI updates (like moving tasks or deleting) are handled with vanilla JavaScript/TypeScript DOM manipulation.
*   **Visual Feedback:** Tasks moved to the "Done" column briefly flash green.
*   **Dark Theme:** The application features a clean, dark user interface.

The project is structured around clear separation of concerns, with modules for types, local storage operations, UI rendering, and the main application logic.

## Building and Running

This project uses Node.js and TypeScript for development and compilation.

### Dependencies

*   **Node.js**: Required for package management (npm) and running build scripts.
*   **TypeScript**: The language used for development, which is compiled to JavaScript.

### Installation

To set up the project locally, first install the necessary Node.js packages:

```bash
npm install
```

### Build

Compile the TypeScript source files from the `src` directory into JavaScript files in the `dist` directory:

```bash
npm run build
```

### Development (Watch Mode)

To automatically recompile TypeScript files whenever changes are detected in the `src` directory, use the development watch command:

```bash
npm run dev
```

### Running the Application

After building, open the `index.html` file in your web browser. For local development, it is recommended to use a local web server (e.g., VS Code's Live Server extension) to correctly serve the static files. For example, it might be available at `http://localhost:5500`.

### Testing

The `package.json` includes a `test` script, but actual tests using Jest are not yet implemented:

```bash
npm run test
```

## Development Conventions

*   **Language**: Primarily TypeScript for application logic, compiled to ES Modules compatible JavaScript.
*   **Styling**: Uses pure CSS with CSS variables (`styles.css`) for a consistent dark theme.
*   **Architecture**: Modular design with separate files for types, storage logic, UI components, and the main application orchestrator.
*   **Data Persistence**: Leverages `localStorage` for client-side data storage.
*   **DOM Manipulation**: Direct manipulation of the Document Object Model using vanilla JavaScript/TypeScript, without external UI frameworks.
*   **Build Process**: `tsc` (TypeScript Compiler) is used directly for compilation, targeting ES2018.