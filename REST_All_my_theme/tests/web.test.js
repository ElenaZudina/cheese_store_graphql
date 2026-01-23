// Import required packages for testing
const request = require('supertest');
const { app, initDb } = require('../app'); // Import the Express app and the DB initializer
const { getModels } = require('../models'); // Import model getter to close connection

// --- Test Suite for the Web Product Controller ---
describe('Web Product Controller Tests', () => {
    let adminAgent; // Agent for admin user (maintains session)
    let initialProducts = [];

    // Before all tests, initialize the database and create a logged-in admin agent.
    beforeAll(async () => {
        await initDb();
        const { Product } = getModels();

        // Fetch initial products to use their IDs in tests
        initialProducts = await Product.findAll({ order: [['id', 'ASC']] });

        // Create and log in an agent for the admin user
        adminAgent = request.agent(app);
        await adminAgent
            .post('/login')
            .send({ email: 'admin@myshop.local', password: '123' });
    });

    // After all tests, close the database connection.
    afterAll(async () => {
        const { sequelize } = getModels();
        await sequelize.close();
    });

    // Test for the main page (listPage)
    test('GET / should display the main page with a list of products', async () => {
        const response = await request(app).get('/').expect(200);

        // Check that the response is HTML and contains the title
        expect(response.headers['content-type']).toMatch(/html/);
        expect(response.text).toContain('<title>Products · MyTour</title>');
        // Check if the page displays the first product's name
        expect(response.text).toContain(initialProducts[0].name);
    });

    // --- Admin CRUD operations through the web interface ---
    describe('Admin Web CRUD Operations', () => {
        const newProductData = {
            name: 'A Brand New Web Tour',
            desc: 'Created via web form.',
            price: 499,
            time: 240,
        };

        // Test the full "create" flow: POST -> redirect -> data in DB
        test('should create a new product via form POST and redirect', async () => {
            // Step 1: Send POST request to create the product
            const response = await adminAgent
                .post('/products')
                .type('form') // Set content-type to application/x-www-form-urlencoded
                .send(newProductData)
                .expect(302); // Expect a redirect

            // Step 2: Check that the redirect location is the homepage
            expect(response.headers.location).toBe('/');

            // Step 3: Verify the new product exists in the database
            const { Product } = getModels();
            const newProduct = await Product.findOne({ where: { name: newProductData.name } });
            expect(newProduct).not.toBeNull();
            expect(Number(newProduct.price)).toBe(newProductData.price);
        });

        // Test the full "update" flow
        test('should update an existing product and redirect', async () => {
            const productToUpdate = initialProducts[0];
            const updatedData = {
                name: 'An Updated Web Tour',
                desc: productToUpdate.desc,
                price: 999,
                time: productToUpdate.time,
            };

            // Step 1: Send POST request to update
            await adminAgent
                .post(`/products/${productToUpdate.id}`)
                .type('form')
                .send(updatedData)
                .expect(302); // Expect a redirect

            // Step 2: Verify the data was updated in the database
            const { Product } = getModels();
            const updatedProduct = await Product.findByPk(productToUpdate.id);
            expect(updatedProduct.name).toBe(updatedData.name);
            expect(Number(updatedProduct.price)).toBe(updatedData.price);
        });

        // Test the "delete" flow
        test('should delete a product and redirect', async () => {
            const productToDelete = initialProducts[1];
            
            // Step 1: Send POST to delete
            await adminAgent
                .post(`/products/${productToDelete.id}/delete`)
                .expect(302); // Expect a redirect

            // Step 2: Verify the product is no longer in the database
            const { Product } = getModels();
            const deletedProduct = await Product.findByPk(productToDelete.id);
            expect(deletedProduct).toBeNull();
        });

        // Test for 404 on non-existent product pages
        test('should return 404 when trying to edit a non-existent product', async () => {
            await adminAgent.get('/products/9999/edit').expect(404);
        });

        test('should return 404 when trying to update a non-existent product', async () => {
            await adminAgent.post('/products/9999').send(newProductData).expect(404);
        });

        test('should return 404 when trying to delete a non-existent product', async () => {
            await adminAgent.post('/products/9999/delete').expect(404);
        });
    });
});
