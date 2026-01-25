const { DataTypes } = require('sequelize');

// Mocking the sequelize instance to prevent actual database connection
const mockSequelize = {
    define: jest.fn((modelName, attributes) => {
        // Return a mock model with rawAttributes for testing its definition
        return {
            name: modelName,
            rawAttributes: attributes,
            // Mock other common Sequelize model methods if needed for other tests
            findByPk: jest.fn(),
            findAll: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            destroy: jest.fn(),
        };
    })
};

// Mock the database configuration file to return our mock sequelize instance
jest.mock('../config/database', () => mockSequelize);

// Import the Cheese model after mocking its dependencies
let Cheese;

describe('Cheese Model', () => {
    beforeAll(() => {
        // Use jest.isolateModules to ensure the module is loaded with the mock
        jest.isolateModules(() => {
            // Re-require the Cheese model within the isolated context
            Cheese = require('../models/cheese');
        });
    });



    // Test 1: Check if the Cheese model is defined
    test('should define the Cheese model', () => {
        // Ensure that sequelize.define was called exactly once to define the Cheese model
        expect(mockSequelize.define).toHaveBeenCalledTimes(1);
        // Ensure the model was defined with the correct name 'Cheese'
        expect(mockSequelize.define).toHaveBeenCalledWith('Cheese', expect.any(Object));
    });

    // Test 2: Check the attributes of the Cheese model
    test('should have correct attributes', () => {
        // Retrieve the attributes passed to sequelize.define
        const attributes = mockSequelize.define.mock.calls[0][1];

        // Check for 'name' attribute
        expect(attributes).toHaveProperty('name');
        expect(attributes.name.type.key).toBe(DataTypes.STRING.key);
        expect(attributes.name.allowNull).toBe(false);

        // Check for 'category' attribute
        expect(attributes).toHaveProperty('category');
        expect(attributes.category.type.key).toBe(DataTypes.TEXT.key);
        expect(attributes.category.allowNull).toBe(false);

        // Check for 'description' attribute
        expect(attributes).toHaveProperty('description');
        expect(attributes.description.type.key).toBe(DataTypes.TEXT.key);
        expect(attributes.description.allowNull).toBe(false);

        // Check for 'price' attribute
        expect(attributes).toHaveProperty('price');
        expect(attributes.price.type.key).toBe(DataTypes.FLOAT.key);
        expect(attributes.price.allowNull).toBe(false);

        // Check for 'image' attribute
        expect(attributes).toHaveProperty('image');
        expect(attributes.image.type.key).toBe(DataTypes.STRING.key);
        expect(attributes.image.allowNull).toBe(false);
    });

    // Test 3: Ensure no unexpected attributes are defined
    test('should not have unexpected attributes', () => {
        const expectedAttributes = ['name', 'category', 'description', 'price', 'image'];
        const attributes = mockSequelize.define.mock.calls[0][1];
        // Check that the number of defined attributes matches the expected count
        expect(Object.keys(attributes).length).toBe(expectedAttributes.length);
        // Ensure all defined attributes are among the expected ones
        Object.keys(attributes).forEach(attr => {
            expect(expectedAttributes).toContain(attr);
        });
    });
});
