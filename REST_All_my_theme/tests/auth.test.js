// Import required packages for testing
const request = require('supertest');
const { app, initDb } = require('../app'); // Import the Express app and the DB initializer
const { getModels } = require('../models'); // Import model getter to close connection

// --- Test Suite for Authentication and Authorization ---
describe('Authentication and Authorization Tests', () => {
    // Before all tests run, initialize the database and sync models.
    // This ensures a clean and consistent state for each test run.
    beforeAll(async () => {
        // The `force: true` option drops tables if they exist, ensuring a fresh start.
        await initDb();
    });

    // After all tests have completed, close the database connection.
    // This prevents Jest from hanging due to an open handle.
    afterAll(async () => {
        const { sequelize } = getModels();
        await sequelize.close();
    });

    // --- Authentication Tests ---
    describe('Authentication: /login and /logout', () => {
        // Create an agent to maintain the session (cookies) across multiple requests.
        const agent = request.agent(app);

        // Test case: Successful login with correct admin credentials.
        test('should allow an admin to log in with correct credentials', async () => {
            const response = await agent
                .post('/login')
                .send({ email: 'admin@myshop.local', password: process.env.ADMIN_DEFAULT_PASSWORD })
                .expect(302); // Expect a redirect (302) upon successful login

            // The redirect location should be the homepage.
            expect(response.headers.location).toBe('/');
        });

        // Test case: Successful logout for a logged-in user.
        test('should allow a logged-in user to log out', async () => {
            // After the previous test, the agent is logged in.
            const response = await agent
                .post('/logout')
                .expect(302); // Expect a redirect on logout

            expect(response.headers.location).toBe('/');
        });

        // Test case: Failed login with incorrect password.
        test('should redirect on failed login with incorrect password', async () => {
            const response = await request(app)
                .post('/login')
                .send({ email: 'user@myshop.local', password: 'wrongpassword' })
                .expect(302); // Expect a redirect because the controller redirects on failure

            // The response should redirect back to the login page with an error query param.
            expect(response.headers.location).toBe('/login?error=1');
        });

        // Test case: Failed login with a non-existent email.
        test('should redirect on failed login with a non-existent email', async () => {
            const response = await request(app)
                .post('/login')
                .send({ email: 'nouser@example.com', password: 'somepassword' })
                .expect(302); // Expect a redirect

            // The response should also redirect back to the login page with an error.
            expect(response.headers.location).toBe('/login?error=1');
        });
    });

    // --- Authorization Tests ---
    describe('Authorization: Accessing Admin Routes', () => {
        // Test case: Deny access to admin routes for a guest (not logged in).
        test('should redirect a guest from an admin page to /login', async () => {
            const response = await request(app)
                .get('/products/new') // An admin-only route
                .expect(302); // Expect a redirect

            // The guest should be redirected to the login page.
            expect(response.headers.location).toBe('/login');
        });

        // Test case: Deny access to admin routes for a regular user.
        test('should return 403 Forbidden for a regular user trying to access an admin page', async () => {
            // Create a logged-in agent for a regular user
            const userAgent = request.agent(app);
            await userAgent
                .post('/login')
                .send({ email: 'user@myshop.local', password: '321' });

            // Attempt to access the admin route
            await userAgent
                .get('/products/new')
                .expect(403); // Expect a 403 Forbidden status
        });

        // Test case: Allow access to admin routes for an admin user.
        test('should allow an admin to access an admin page', async () => {
            // Create a logged-in agent for an admin user
            const adminAgent = request.agent(app);
            await adminAgent
                .post('/login')
                .send({ email: 'admin@myshop.local', password: process.env.ADMIN_DEFAULT_PASSWORD });

            // Attempt to access the admin route
            await adminAgent
                .get('/products/new')
                .expect(200); // Expect a 200 OK status, rendering the page
        });
    });
});
