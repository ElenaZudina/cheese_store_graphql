// Import the functions to be tested
import { loadTasks, saveTasks, generateId } from '../src/storage';
// Import the Task type for type safety in tests
import { Task, Status, Priority } from '../src/types';

// Mock localStorage before all tests
// This ensures that localStorage operations do not affect the actual browser's localStorage
// and provides a clean slate for each test.
const localStorageMock = (function () {
    let store: { [key: string]: string } = {};
    return {
        getItem: jest.fn((key: string) => store[key] || null),
        setItem: jest.fn((key: string, value: string) => {
            store[key] = value.toString();
        }),
        clear: jest.fn(() => {
            store = {};
        }),
        removeItem: jest.fn((key: string) => {
            delete store[key];
        }),
    };
})();

// Assign the mocked localStorage to the global object before all tests
// and restore it after all tests are done.
Object.defineProperty(window, 'localStorage', {
    value: localStorageMock,
});

describe('storage.ts', () => {
    // Clear localStorage mock before each test to ensure test isolation
    beforeEach(() => {
        localStorageMock.clear();
        jest.clearAllMocks(); // Clear any previous mock calls
    });

    describe('loadTasks', () => {
        // Test case 1: Returns an empty array if localStorage is empty
        test('should return an empty array if localStorage is empty', () => {
            localStorageMock.getItem.mockReturnValueOnce(null);
            expect(loadTasks()).toEqual([]);
            expect(localStorageMock.getItem).toHaveBeenCalledWith('kanban_tasks_v1');
        });

        // Test case 2: Returns an empty array if localStorage contains invalid JSON
        test('should return an empty array if localStorage contains invalid JSON', () => {
            localStorageMock.getItem.mockReturnValueOnce('invalid json');
            expect(loadTasks()).toEqual([]);
            expect(localStorageMock.getItem).toHaveBeenCalledWith('kanban_tasks_v1');
        });

        // Test case 3: Returns an empty array if localStorage contains a non-array JSON
        test('should return an empty array if localStorage contains a non-array JSON', () => {
            localStorageMock.getItem.mockReturnValueOnce(JSON.stringify({ someKey: 'someValue' }));
            expect(loadTasks()).toEqual([]);
        });

        // Test case 4: Returns an empty array if localStorage contains an array of invalid task objects
        test('should return an empty array if localStorage contains an array of invalid task objects', () => {
            const invalidTasks = [
                { id: '1', title: 'Task 1' }, // Missing createdAt, status
                { id: '2', createdAt: '2023-01-01T00:00:00Z' }, // Missing title, status
            ];
            localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(invalidTasks));
            expect(loadTasks()).toEqual([]);
        });

        // Test case 5: Returns a filtered array if localStorage contains a mix of valid and invalid task objects
        test('should return a filtered array if localStorage contains a mix of valid and invalid task objects', () => {
            const mixedTasks = [
                { id: '1', title: 'Valid Task 1', createdAt: '2023-01-01T00:00:00Z', status: 'todo', priority: 'low' },
                { id: '2', title: 'Invalid Task', createdAt: '2023-01-01T00:00:00Z' }, // Missing status
                { id: '3', title: 'Valid Task 2', createdAt: '2023-01-02T00:00:00Z', status: 'wip', priority: 'medium' },
            ];
            const expectedTasks: Task[] = [
                { id: '1', title: 'Valid Task 1', createdAt: '2023-01-01T00:00:00Z', status: 'todo', priority: 'low' },
                { id: '3', title: 'Valid Task 2', createdAt: '2023-01-02T00:00:00Z', status: 'wip', priority: 'medium' },
            ];
            localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(mixedTasks));
            expect(loadTasks()).toEqual(expectedTasks);
        });

        // Test case 6: Returns a correct array of Task objects if localStorage contains valid data
        test('should return a correct array of Task objects if localStorage contains valid data', () => {
            const validTasks: Task[] = [
                { id: '1', title: 'Test Task 1', createdAt: '2023-01-01T00:00:00Z', status: 'todo', priority: 'low' },
                { id: '2', title: 'Test Task 2', createdAt: '2023-01-02T00:00:00Z', status: 'done', priority: 'high' },
            ];
            localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(validTasks));
            expect(loadTasks()).toEqual(validTasks);
        });

        // Test case 7: Handles different valid statuses correctly
        test('should handle different valid statuses correctly', () => {
            const tasksWithStatuses: Task[] = [
                { id: '1', title: 'Task Todo', createdAt: '2023-01-01T00:00:00Z', status: 'todo', priority: 'low' },
                { id: '2', title: 'Task Wip', createdAt: '2023-01-02T00:00:00Z', status: 'wip', priority: 'medium' },
                { id: '3', title: 'Task Test', createdAt: '2023-01-03T00:00:00Z', status: 'test', priority: 'high' },
                { id: '4', title: 'Task Done', createdAt: '2023-01-04T00:00:00Z', status: 'done', priority: 'low' },
            ];
            localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(tasksWithStatuses));
            expect(loadTasks()).toEqual(tasksWithStatuses);
        });

        // Test case 8: Filters out tasks with invalid status
        test('should filter out tasks with invalid status', () => {
            const tasksWithInvalidStatus: any[] = [
                { id: '1', title: 'Valid Task', createdAt: '2023-01-01T00:00:00Z', status: 'todo', priority: 'low' },
                { id: '2', title: 'Invalid Status Task', createdAt: '2023-01-02T00:00:00Z', status: 'invalid', priority: 'medium' },
            ];
            const expectedTasks: Task[] = [
                { id: '1', title: 'Valid Task', createdAt: '2023-01-01T00:00:00Z', status: 'todo', priority: 'low' },
            ];
            localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(tasksWithInvalidStatus));
            expect(loadTasks()).toEqual(expectedTasks);
        });
    });

    describe('saveTasks', () => {
        // Test case 1: Saves an empty array to localStorage
        test('should save an empty array to localStorage', () => {
            const tasks: Task[] = [];
            saveTasks(tasks);
            expect(localStorageMock.setItem).toHaveBeenCalledWith('kanban_tasks_v1', '[]');
        });

        // Test case 2: Saves a valid array of tasks to localStorage
        test('should save a valid array of tasks to localStorage', () => {
            const tasks: Task[] = [
                { id: '1', title: 'Save Test 1', createdAt: '2023-01-01T00:00:00Z', status: 'todo', priority: 'low' },
                { id: '2', title: 'Save Test 2', createdAt: '2023-01-02T00:00:00Z', status: 'wip', priority: 'medium' },
            ];
            saveTasks(tasks);
            expect(localStorageMock.setItem).toHaveBeenCalledWith('kanban_tasks_v1', JSON.stringify(tasks));
        });

        // Test case 3: Ensures JSON.stringify is called
        test('should call JSON.stringify to store tasks', () => {
            const tasks: Task[] = [{ id: '1', title: 'Task to JSON', createdAt: '2023-01-01T00:00:00Z', status: 'todo', priority: 'high' }];
            const stringifySpy = jest.spyOn(JSON, 'stringify');
            saveTasks(tasks);
            expect(stringifySpy).toHaveBeenCalledWith(tasks);
            expect(localStorageMock.setItem).toHaveBeenCalledWith('kanban_tasks_v1', JSON.stringify(tasks));
            stringifySpy.mockRestore(); // Restore original JSON.stringify
        });
    });

    describe('generateId', () => {
        // Test case 1: Should return a string
        test('should return a string', () => {
            expect(typeof generateId()).toBe('string');
        });

        // Test case 2: Should return a unique ID for successive calls
        test('should return a unique ID for successive calls', () => {
            const id1 = generateId();
            const id2 = generateId();
            expect(id1).not.toBe(id2);
        });

        // Test case 3: Should return an ID that includes a timestamp part and a random suffix
        test('should return an ID that includes a timestamp part and a random suffix', () => {
            // Mock Date.now and Math.random for predictable output
            jest.spyOn(Date, 'now').mockReturnValue(1672531200000); // Jan 1, 2023 00:00:00 UTC
            jest.spyOn(Math, 'random').mockReturnValue(0.123456789);

            const expectedIdPart1 = (1672531200000).toString(36); // Base36 of timestamp
            const expectedIdPart2 = (0.123456789).toString(36).slice(2, 8); // Random suffix
            const expectedId = `${expectedIdPart1}_${expectedIdPart2}`;

            expect(generateId()).toBe(expectedId);

            // Restore original Date.now and Math.random
            jest.spyOn(Date, 'now').mockRestore();
            jest.spyOn(Math, 'random').mockRestore();
        });
    });
});
