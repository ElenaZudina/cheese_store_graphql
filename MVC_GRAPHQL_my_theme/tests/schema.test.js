// Import necessary GraphQL types for testing schema definition
const {
    GraphQLObjectType,
    GraphQLSchema,
    GraphQLID,
    GraphQLString,
    GraphQLList,
    GraphQLFloat,
    GraphQLNonNull
} = require('graphql');

// Global mock functions for instance methods
const mockSave = jest.fn();
const mockDestroy = jest.fn();

// Mock the Cheese model as resolvers interact with it
// This mock will serve as the `Cheese` object exported by `../models/cheese`
const mockCheese = jest.fn(function (data) {
    // This function acts as the constructor for new Cheese instances
    Object.assign(this, data); // Assign initial data to the instance
    this.save = mockSave; // Use the global mockSave
    this.destroy = mockDestroy; // Use the global mockDestroy
    return this;
});

// Add static methods directly to the mock function (which represents the Model)
mockCheese.findByPk = jest.fn();
mockCheese.findAll = jest.fn();

// Mock the '../models/cheese' module to export our refined mockCheese
jest.mock('../models/cheese', () => mockCheese);

// Import the GraphQL schema after mocking its dependencies
const schema = require('../graphql/schema');

describe('GraphQL Schema', () => {
    // Clear all mocks before each test to ensure isolation
    beforeEach(() => {
        mockCheese.findByPk.mockClear();
        mockCheese.findAll.mockClear();
        mockCheese.mockClear(); // Clears calls to mockCheese as a constructor
        mockSave.mockClear();    // Clear global mockSave
        mockDestroy.mockClear(); // Clear global mockDestroy
    });

    // Test CheeseType definition
    describe('CheeseType', () => {
        let CheeseType;

        beforeAll(() => {
            // Access the CheeseType from the schema's query fields, assuming it's part of it
            // Or we can load the schema file in an isolated context
            // For now, let's assume it's exported or accessible via the schema
            // A more direct way is to re-import it or grab it from the schema definition
            // Given the schema structure, it's defined directly
            const { CheeseType: LoadedCheeseType } = require('../graphql/schema'); // This re-imports, which is bad for isolated modules
            // A better way is to get it from the schema itself.
            // GraphQLSchema doesn't directly expose named types by default in an easy way without introspection.
            // For this test, we can assume it's defined in the same scope or directly test its structure as part of the schema
            // A simpler approach for unit testing the type definition itself is to import the types directly from the schema file
            // if they were exported, or check the fields against a known object.

            // Since CheeseType is not directly exported, we'll check it via the RootQuery or Mutation
            // This requires parsing the schema to get the type definition.
            // For simplicity, let's assume we can get it via the query fields.
            const queryFields = schema.getQueryType().getFields();
            CheeseType = queryFields.cheese.type; // This gets the CheeseType from the 'cheese' query
        });

        // Test if the CheeseType has the correct fields
        test('should have all expected fields', () => {
            const fields = CheeseType.getFields();
            expect(fields).toHaveProperty('id');
            expect(fields).toHaveProperty('name');
            expect(fields).toHaveProperty('description');
            expect(fields).toHaveProperty('price');
            expect(fields).toHaveProperty('image');
            expect(fields).toHaveProperty('category');
        });

        // Test field types for CheeseType
        test('should have correct field types', () => {
            const fields = CheeseType.getFields();
            expect(fields.id.type).toBe(GraphQLID);
            expect(fields.name.type).toBe(GraphQLString);
            expect(fields.description.type).toBe(GraphQLString);
            expect(fields.price.type).toBe(GraphQLFloat);
            expect(fields.image.type).toBe(GraphQLString);
            expect(fields.category.type).toBe(GraphQLString);
        });
    });

    // Test RootQuery resolvers
    describe('RootQuery', () => {
        // Test 'cheese' query resolver
        test('cheese resolver should call Cheese.findByPk', async () => {
            const mockCheeseData = { id: '1', name: 'Brie' };
            mockCheese.findByPk.mockResolvedValue(mockCheeseData);

            const rootQueryFields = schema.getQueryType().getFields();
            const result = await rootQueryFields.cheese.resolve(null, { id: '1' });

            // Expect findByPk to be called with the correct ID
            expect(mockCheese.findByPk).toHaveBeenCalledTimes(1);
            expect(mockCheese.findByPk).toHaveBeenCalledWith('1');
            // Expect the result to match the mocked data
            expect(result).toEqual(mockCheeseData);
        });

        // Test 'cheeses' query resolver
        test('cheeses resolver should call Cheese.findAll', async () => {
            const mockCheesesData = [{ id: '1', name: 'Brie' }, { id: '2', name: 'Cheddar' }];
            mockCheese.findAll.mockResolvedValue(mockCheesesData);

            const rootQueryFields = schema.getQueryType().getFields();
            const result = await rootQueryFields.cheeses.resolve(null, {});

            // Expect findAll to be called
            expect(mockCheese.findAll).toHaveBeenCalledTimes(1);
            expect(mockCheese.findAll).toHaveBeenCalledWith(); // No arguments for findAll
            // Expect the result to match the mocked data
            expect(result).toEqual(mockCheesesData);
        });
    });

    // Test Mutation resolvers
    describe('Mutation', () => {
        // Test 'addCheese' mutation resolver
        test('addCheese resolver should create and save a new cheese', async () => {
            const newCheeseData = {
                name: 'Gouda',
                category: 'Hard',
                description: 'Dutch cheese',
                price: 15.00,
                image: 'gouda.jpg'
            };
            const expectedId = '3';
            const expectedResult = { id: expectedId, ...newCheeseData, save: expect.any(Function), destroy: expect.any(Function) };

            // When save is called on the new instance, it should modify the instance with an ID
            // and then resolve with that instance.
            mockSave.mockImplementationOnce(function() { // Use mockImplementationOnce for this specific test
                this.id = expectedId; // Add the ID to the instance
                return Promise.resolve(this);
            });

            const mutationFields = schema.getMutationType().getFields();
            const result = await mutationFields.addCheese.resolve(null, newCheeseData);

            // Expect Cheese constructor to be called with new data
            expect(mockCheese).toHaveBeenCalledTimes(1);
            expect(mockCheese).toHaveBeenCalledWith(newCheeseData);
            // Expect save method to be called on the created instance
            expect(mockSave).toHaveBeenCalledTimes(1);
            // Expect the result to be the saved cheese, with its instance methods
            expect(result).toEqual(expectedResult);
        });

        // Test 'updateCheese' mutation resolver
        test('updateCheese resolver should find, update, and save an existing cheese', async () => {
            const existingCheese = {
                id: '1',
                name: 'Old Brie',
                category: 'Soft',
                description: 'French soft cheese',
                price: 10.00,
                image: 'brie.jpg',
                save: jest.fn().mockResolvedValue({ /* updated cheese */ }), // Mock save on this specific instance
            };
            const updatedData = {
                id: '1',
                name: 'New Brie',
                price: 12.00,
            };

            // Mock findByPk to return the existing cheese
            mockCheese.findByPk.mockResolvedValue(existingCheese);
            existingCheese.save.mockResolvedValue({ ...existingCheese, ...updatedData });

            const mutationFields = schema.getMutationType().getFields();
            const result = await mutationFields.updateCheese.resolve(null, updatedData);

            // Expect findByPk to be called with the correct ID
            expect(mockCheese.findByPk).toHaveBeenCalledTimes(1);
            expect(mockCheese.findByPk).toHaveBeenCalledWith('1');
            // Expect the existing cheese's properties to be updated
            expect(existingCheese.name).toBe(updatedData.name);
            expect(existingCheese.price).toBe(updatedData.price);
            // Expect save method to be called on the instance
            expect(existingCheese.save).toHaveBeenCalledTimes(1);
            // Expect the result to reflect the updated cheese
            expect(result.name).toBe(updatedData.name);
            expect(result.price).toBe(updatedData.price);
        });

        // Test 'updateCheese' mutation resolver when cheese not found
        test('updateCheese resolver should throw an error if cheese not found', async () => {
            mockCheese.findByPk.mockResolvedValue(null); // No cheese found

            const updatedData = { id: '99', name: 'NonExistent' };
            const mutationFields = schema.getMutationType().getFields();

            // Expect the resolver to throw an error
            await expect(mutationFields.updateCheese.resolve(null, updatedData))
                .rejects.toThrow('Сыр не найден');
            expect(mockCheese.findByPk).toHaveBeenCalledTimes(1);
            expect(mockSave).not.toHaveBeenCalled(); // save should not be called
        });


        // Test 'deleteCheese' mutation resolver
        test('deleteCheese resolver should find and destroy an existing cheese', async () => {
            const existingCheese = {
                id: '1',
                name: 'Brie',
                destroy: jest.fn().mockResolvedValue(true) // Mock destroy on this specific instance
            };

            mockCheese.findByPk.mockResolvedValue(existingCheese);

            const mutationFields = schema.getMutationType().getFields();
            const result = await mutationFields.deleteCheese.resolve(null, { id: '1' });

            // Expect findByPk to be called
            expect(mockCheese.findByPk).toHaveBeenCalledTimes(1);
            expect(mockCheese.findByPk).toHaveBeenCalledWith('1');
            // Expect destroy method to be called on the instance
            expect(existingCheese.destroy).toHaveBeenCalledTimes(1);
            // Expect the result to be the deleted cheese
            expect(result).toEqual(existingCheese);
        });

        // Test 'deleteCheese' mutation resolver when cheese not found
        test('deleteCheese resolver should throw an error if cheese not found', async () => {
            mockCheese.findByPk.mockResolvedValue(null); // No cheese found

            const mutationFields = schema.getMutationType().getFields();

            // Expect the resolver to throw an error
            await expect(mutationFields.deleteCheese.resolve(null, { id: '99' }))
                .rejects.toThrow('Сыр не найден');
            expect(mockCheese.findByPk).toHaveBeenCalledTimes(1);
            expect(mockDestroy).not.toHaveBeenCalled(); // destroy should not be called
        });
    });
});