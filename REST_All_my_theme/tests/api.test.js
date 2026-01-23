// Import required packages for testing
const request = require('supertest');
const { app, initDb } = require('../app'); // Import the Express app and the DB initializer
const { getModels } = require('../models'); // Import model getter to close connection

// --- Test Suite for the Product REST API ---
describe('Product API Tests (/api/products)', () => {
    let adminAgent; // Agent for admin user (maintains session)
    let userAgent; // Agent for regular user
    let initialProducts = [];

    // Before all tests, initialize the database and create logged-in agents.
    beforeAll(async () => {
        await initDb();
        const { Product } = getModels();

        // Fetch initial products created by initDb to use in tests
        initialProducts = await Product.findAll({ order: [['id', 'ASC']] });

        // Create and log in an agent for the admin user
        adminAgent = request.agent(app);
        await adminAgent
            .post('/login')
            .send({ email: 'admin@myshop.local', password: '123' });

        // Create and log in an agent for the regular user
        userAgent = request.agent(app);
        await userAgent
            .post('/login')
            .send({ email: 'user@myshop.local', password: '321' });
    });

    // After all tests, close the database connection.
    afterAll(async () => {
        const { sequelize } = getModels();
        await sequelize.close();
    });

    // --- GET Endpoints ---
    describe('GET /api/products', () => {
        // Test case: should retrieve a list of all products.
        test('should return a list of all products', async () => {
            const response = await request(app)
                .get('/api/products')
                .expect(200);

            // The response should be a JSON array.
            expect(response.body).toBeInstanceOf(Array);
            // The number of products should match what was seeded in the database.
            expect(response.body.length).toBe(initialProducts.length);
            // Check if the first product's name matches.
            expect(response.body[0].name).toBe(initialProducts[0].name);
        });
    });

    describe('GET /api/products/:id', () => {
        // Test case: should retrieve a single product by its ID.
        test('should return a single product for a valid ID', async () => {
            const firstProductId = initialProducts[0].id;
            const response = await request(app)
                .get(`/api/products/${firstProductId}`)
                .expect(200);
            
            // The returned object's ID and name should match the requested product.
            expect(response.body.id).toBe(firstProductId);
            expect(response.body.name).toBe(initialProducts[0].name);
        });

        // Test case: should return a 404 error for a non-existent ID.
        test('should return 404 Not Found for a non-existent ID', async () => {
            await request(app)
                .get('/api/products/9999')
                .expect(404);
        });
    });

    // --- POST, PUT, DELETE Endpoints (Access Control) ---
    describe('POST /api/products (Create)', () => {
        const newProductData = { name: 'New Test Tour', desc: 'A great tour', price: 100, time: 120 };

        // Test case: Admin should be able to create a product.
        test('should allow an admin to create a new product', async () => {
            const response = await adminAgent
                .post('/api/products')
                .send(newProductData)
                .expect(201); // 201 Created

            // The response body should contain the newly created product.
            expect(response.body.name).toBe(newProductData.name);
            expect(response.body.id).toBeDefined();
        });

        // Test case: Regular user should be forbidden to create a product.
        test('should return 403 Forbidden for a regular user', async () => {
            await userAgent
                .post('/api/products')
                .send(newProductData)
                .expect(403);
        });

        // Test case: Guest (unauthenticated) should be forbidden to create a product.
        test('should return 403 Forbidden for a guest', async () => {
            await request(app) // Use a new, unauthenticated agent
                .post('/api/products')
                .send(newProductData)
                .expect(403);
        });
    });
    
    describe('PUT /api/products/:id (Update)', () => {
        const updatedData = { name: 'Updated Tour Name', price: 150, time: 180 };

        // Test case: Admin should be able to update a product.
        test('should allow an admin to update a product', async () => {
            const productIdToUpdate = initialProducts[1].id;
            const response = await adminAgent
                .put(`/api/products/${productIdToUpdate}`)
                .send(updatedData)
                .expect(200);

            // The response should contain the updated product details.
            expect(response.body.name).toBe(updatedData.name);
            expect(response.body.price).toBe(updatedData.price);
        });

        // Test case: Regular user should be forbidden to update a product.
        test('should return 403 Forbidden for a regular user', async () => {
            const productIdToUpdate = initialProducts[1].id;
            await userAgent
                .put(`/api/products/${productIdToUpdate}`)
                .send(updatedData)
                .expect(403);
        });

        // Test case: Admin should get 404 for updating a non-existent product.
        test('should return 404 Not Found when admin tries to update a non-existent product', async () => {
            await adminAgent
                .put('/api/products/9999')
                .send(updatedData)
                .expect(404);
        });
    });

    describe('DELETE /api/products/:id (Remove)', () => {
        // Test case: Admin should be able to delete a product.
        test('should allow an admin to delete a product', async () => {
            const productToDelete = initialProducts[2];

            await adminAgent
                .delete(`/api/products/${productToDelete.id}`)
                .expect(204); // 204 No Content

            // Verify that the product is actually deleted by trying to fetch it again.
            await request(app)
                .get(`/api/products/${productToDelete.id}`)
                .expect(404);
        });

        // Test case: Regular user should be forbidden to delete a product.
        test('should return 403 Forbidden for a regular user', async () => {
            const productIdToDelete = initialProducts[3].id;
            await userAgent
                .delete(`/api/products/${productIdToDelete}`)
                .expect(403);
        });

        // Test case: Admin should get 404 for deleting a non-existent product.
        test('should return 404 Not Found when admin tries to delete a non-existent product', async () => {
            await adminAgent
                .delete('/api/products/9999')
                .expect(404);
        });
    });
});
