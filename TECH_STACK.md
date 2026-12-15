# Tech Stack and Roles

### Frontend (Client-Side)
*   **[React](https://react.dev/)**: The core JavaScript library for building the user interface and managing component state.
*   **[Vite](https://vitejs.dev/)**: A modern, fast build tool and development server (replaces generic Webpack/Create-React-App setups).
*   **[Tailwind CSS](https://tailwindcss.com/)**: A utility-first CSS framework used for styling the application efficiently.
*   **[React Router](https://reactrouter.com/)**: Handles client-side navigation and routing (e.g., ensuring the URL changes without reloading the page).
*   **[Axios](https://axios-http.com/)**: A Promise-based HTTP client used to make API requests to the backend.
*   **[Heroicons](https://heroicons.com/)**: A set of SVG icons used throughout the UI.

### Backend (Server-Side)
*   **[Node.js](https://nodejs.org/)**: The runtime environment that executes JavaScript code on the server.
*   **[Express.js](https://expressjs.com/)**: A minimal and flexible web application framework for Node.js, used to build the API endpoints.
*   **[MongoDB](https://www.mongodb.com/)**: The NoSQL database used to store application data (users, trips, etc.).
*   **[Mongoose](https://mongoosejs.com/)**: An Object Data Modeling (ODM) library that provides a schema-based solution to model application data for MongoDB.
*   **[JSON Web Token (JWT)](https://jwt.io/)**: Used for securely handling user authentication and session management.
*   **[Bcrypt.js](https://www.npmjs.com/package/bcryptjs)**: Used for hashing passwords before storing them in the database for security.
*   **[Helmet](https://helmetjs.github.io/)**: Middleware that helps secure Express apps by setting various HTTP headers.
*   **[Morgan](https://github.com/expressjs/morgan)**: An HTTP request logger middleware for Node.js (useful for debugging).

### Infrastructure & Tools
*   **[Docker](https://www.docker.com/)**: Used to containerize services (specifically configured to run the MongoDB database easily via `docker-compose`).
*   **[Nodemon](https://nodemon.io/)**: A utility that automatically restarts the backend server when file changes are detected during development.
