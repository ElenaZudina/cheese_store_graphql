// Import necessary types
import { Task, Status, Priority } from '../src/types';

// Import the functions to be tested.
// We import the entire module as 'uiModule' to allow spying on its exports.
import * as uiModule from '../src/ui';
const { formatDate, createTaskElement, bindDragAndDrop, renderBoard } = uiModule;

describe('ui.ts', () => {

    beforeEach(() => {
        // Clear all mock calls and reset their implementations before each test
        jest.clearAllMocks();
        // Clear the DOM for a clean slate in each test
        document.body.innerHTML = '';
    });

    describe('formatDate', () => {
        let originalToLocaleString: typeof Date.prototype.toLocaleString;

        beforeAll(() => {
            // Save the original method to restore it later
            originalToLocaleString = Date.prototype.toLocaleString;
        });

        afterEach(() => {
            // Restore the original method after each test in this block
            Date.prototype.toLocaleString = originalToLocaleString;
        });

        test('should correctly format an ISO date string to a locale-specific string', () => {
            const isoString = '2023-01-25T10:30:00.000Z';
            // Correct way to mock a global native function by assigning a jest.fn() to it.
            // Casting to `any` is necessary to override the readonly property for testing.
            (Date.prototype.toLocaleString as any) = jest.fn<string, Parameters<typeof Date.prototype.toLocaleString>>((locale, options) => {
                return '01/25/2023, 10:30 AM'; // Predictable output for the test
            });

            expect(formatDate(isoString)).toBe('01/25/2023, 10:30 AM');
            expect(Date.prototype.toLocaleString).toHaveBeenCalledTimes(1);
        });

        test('should format different date and time values', () => {
            const isoString = '2024-12-31T23:59:59.000Z';
            (Date.prototype.toLocaleString as any) = jest.fn<string, Parameters<typeof Date.prototype.toLocaleString>>((locale, options) => {
                return '12/31/2024, 11:59 PM'; // Predictable output for the test
            });

            expect(formatDate(isoString)).toBe('12/31/2024, 11:59 PM');
            expect(Date.prototype.toLocaleString).toHaveBeenCalledTimes(1);
        });
    });

    describe('createTaskElement', () => {
        const mockTask: Task = {
            id: 'task-123',
            title: 'Test Task Title',
            createdAt: '2023-01-25T10:30:00.000Z',
            status: 'todo',
            priority: 'medium'
        };

        let taskElement: HTMLElement;
        let originalToLocaleString: typeof Date.prototype.toLocaleString;

        beforeAll(() => {
            originalToLocaleString = Date.prototype.toLocaleString;
        });

        beforeEach(() => {
            document.body.innerHTML = '';
            // Mock Date.prototype.toLocaleString for predictable output of formatDate
            // This is the direct mocking for the internal call within createTaskElement
            (Date.prototype.toLocaleString as any) = jest.fn<string, Parameters<typeof Date.prototype.toLocaleString>>(() => {
                return '01/25/2023, 10:30 AM';
            });
            taskElement = createTaskElement(mockTask); // Call the actual createTaskElement
        });

        afterEach(() => {
            Date.prototype.toLocaleString = originalToLocaleString; // Restore
        });

        test('should create an article element with class "card"', () => {
            expect(taskElement.tagName).toBe('ARTICLE');
            expect(taskElement.classList.contains('card')).toBe(true);
        });

        test('should set draggable attribute to true', () => {
            expect(taskElement.draggable).toBe(true);
        });

        test('should set data-id attribute to task.id', () => {
            expect(taskElement.dataset.id).toBe(mockTask.id);
        });

        test('should correctly display task.title in .card-title', () => {
            const titleElement = taskElement.querySelector('.card-title');
            expect(titleElement).not.toBeNull();
            expect(titleElement?.textContent).toBe(mockTask.title);
        });

        test('should correctly display formatted createdAt in .card-meta', () => {
            const metaElement = taskElement.querySelector('.card-meta');
            expect(metaElement).not.toBeNull();
            // Expect the text content that the *mocked* Date.prototype.toLocaleString produces.
            // This implicitly verifies formatDate was called correctly internally.
            expect(metaElement?.textContent).toBe(`Created: 01/25/2023, 10:30 AM`);
        });

        test('should correctly display task.priority in .card-priority with the correct class', () => {
            const priorityElement = taskElement.querySelector('.card-priority');
            expect(priorityElement).not.toBeNull();
            expect(priorityElement?.textContent).toBe(mockTask.priority.toUpperCase());
            expect(priorityElement?.classList.contains(mockTask.priority)).toBe(true);
        });

        test('should include a delete button with correct attributes and text', () => {
            const deleteButton = taskElement.querySelector('.card-delete');
            expect(deleteButton).not.toBeNull();
            expect(deleteButton?.tagName).toBe('BUTTON');
            expect(deleteButton?.getAttribute('type')).toBe('button');
            expect(deleteButton?.getAttribute('title')).toBe('Delete task');
            expect(deleteButton?.getAttribute('aria-label')).toBe('Delete task');
            expect(deleteButton?.textContent).toBe('x');
        });
    });

    describe('bindDragAndDrop', () => {
        let mockColumns: Record<Status, HTMLElement>;
        let mockOnMove: jest.Mock;
        let todoCol: HTMLElement;
        let wipCol: HTMLElement;
        let testCol: HTMLElement;
        let doneCol: HTMLElement;
        let mockCard: HTMLElement;

        beforeEach(() => {
            document.body.innerHTML = `
                <div id="col-todo" data-status="todo" class="column-drop"></div>
                <div id="col-wip" data-status="wip" class="column-drop"></div>
                <div id="col-test" data-status="test" class="column-drop"></div>
                <div id="col-done" data-status="done" class="column-drop"></div>
                <article class="card" data-id="card-123" draggable="true"></article>
            `;
            todoCol = document.getElementById('col-todo') as HTMLElement;
            wipCol = document.getElementById('col-wip') as HTMLElement;
            testCol = document.getElementById('col-test') as HTMLElement;
            doneCol = document.getElementById('col-done') as HTMLElement;
            mockCard = document.querySelector('.card') as HTMLElement;

            mockColumns = {
                todo: todoCol,
                wip: wipCol,
                test: testCol,
                done: doneCol
            };
            mockOnMove = jest.fn();

            bindDragAndDrop(mockColumns, mockOnMove); // Call the actual bindDragAndDrop
        });

        // Helper to dispatch custom drag events for testing purposes.
        function dispatchDragEvent(
            element: HTMLElement,
            type: string,
            dataTransferMock?: DataTransfer // Optional mock DataTransfer object
        ): Event {
            const event = new Event(type, { bubbles: true, cancelable: true });
            // Manual assignment of dataTransfer property, casting through 'any' to satisfy TypeScript
            Object.defineProperty(event, 'dataTransfer', {
                value: (dataTransferMock || { getData: jest.fn(), setData: jest.fn() }) as any as DataTransfer,
                writable: true,
                configurable: true,
            });
            element.dispatchEvent(event);
            return event;
        }

        test('should add/remove drag-over class on dragover and dragleave events', () => {
            dispatchDragEvent(wipCol, 'dragover');
            expect(wipCol.classList.contains('drag-over')).toBe(true);

            dispatchDragEvent(wipCol, 'dragleave');
            expect(wipCol.classList.contains('drag-over')).toBe(false);
        });

        test('should call onMove with correct taskId and to status on drop', () => {
            const taskId = 'card-123';
            const mockDataTransfer = {
                getData: jest.fn((format: string) => (format === 'text/plain' ? taskId : '')),
                setData: jest.fn(),
            };

            dispatchDragEvent(mockCard, 'dragstart', mockDataTransfer as any as DataTransfer);
            dispatchDragEvent(wipCol, 'drop', mockDataTransfer as any as DataTransfer);

            expect(mockOnMove).toHaveBeenCalledWith(taskId, 'wip');
            expect(wipCol.classList.contains('drag-over')).toBe(false);
        });

        test('should set dataTransfer on dragstart from card\'s data-id', () => {
            const mockDataTransfer = {
                getData: jest.fn(),
                setData: jest.fn(),
            };
            dispatchDragEvent(mockCard, 'dragstart', mockDataTransfer as any as DataTransfer);
            expect(mockDataTransfer.setData).toHaveBeenCalledWith('text/plain', 'card-123');
            expect(mockCard.style.opacity).toBe('0.6');
        });

        test('should reset card opacity on dragend', () => {
            dispatchDragEvent(mockCard, 'dragstart'); // First, trigger dragstart to set opacity
            expect(mockCard.style.opacity).toBe('0.6');
            dispatchDragEvent(mockCard, 'dragend'); // Then, trigger dragend
            expect(mockCard.style.opacity).toBe(''); // Verify opacity reset
        });
    });

    describe('renderBoard', () => {
        let mockColumns: Record<Status, HTMLElement>;
        let todoCol: HTMLElement;
        let wipCol: HTMLElement;
        let testCol: HTMLElement;
        let doneCol: HTMLElement;

        const mockTasks: Task[] = [
            { id: 't1', title: 'Task 1', createdAt: '2023-01-01T00:00:00Z', status: 'todo', priority: 'low' },
            { id: 't2', title: 'Task 2', createdAt: '2023-01-02T00:00:00Z', status: 'wip', priority: 'medium' },
            { id: 't3', title: 'Task 3', createdAt: '2023-01-03T00:00:00Z', status: 'done', priority: 'high' },
        ];

        let originalToLocaleString: typeof Date.prototype.toLocaleString;

        beforeAll(() => {
            originalToLocaleString = Date.prototype.toLocaleString;
        });

        beforeEach(() => {
            document.body.innerHTML = `
                <div id="col-todo" data-status="todo" class="column-drop"><div class="old-card"></div></div>
                <div id="col-wip" data-status="wip" class="column-drop"><div class="old-card"></div></div>
                <div id="col-test" data-status="test" class="column-drop"></div>
                <div id="col-done" data-status="done" class="column-drop"><div class="old-card"></div></div>
            `;
            todoCol = document.getElementById('col-todo') as HTMLElement;
            wipCol = document.getElementById('col-wip') as HTMLElement;
            testCol = document.getElementById('col-test') as HTMLElement;
            doneCol = document.getElementById('col-done') as HTMLElement;

            mockColumns = {
                todo: todoCol,
                wip: wipCol,
                test: testCol,
                done: doneCol
            };

            // Mock Date.prototype.toLocaleString for predictable output of formatDate
            (Date.prototype.toLocaleString as any) = jest.fn(() => '01/01/2023, 03:00 AM'); // Consistent mock output
            // We are NOT spying on createTaskElement here, because of the sibling mock problem.
            // Instead, renderBoard will call the actual createTaskElement, and we will assert on its output.

            renderBoard(mockTasks, mockColumns); // Call the actual renderBoard
        });

        afterEach(() => {
            Date.prototype.toLocaleString = originalToLocaleString; // Restore
        });

        test('should clear existing content of all columns', () => {
            expect(todoCol.querySelector('.old-card')).toBeNull(); // Verify old content is cleared
            expect(wipCol.querySelector('.old-card')).toBeNull();
            expect(doneCol.querySelector('.old-card')).toBeNull();
        });

        test('should append the correct number of elements to columns', () => {
            expect(todoCol.children.length).toBe(1);
            expect(wipCol.children.length).toBe(1);
            expect(doneCol.children.length).toBe(1);
            expect(testCol.children.length).toBe(0);
        });

        test('should append each created task element to the correct column with expected content', () => {
            // The content should match what the actual createTaskElement produces, given our mocked Date.prototype.toLocaleString
            // Example of what actual createTaskElement produces:
            // <article class="card" data-id="t1" draggable="true">
            //   <button class="card-delete" type="button" title="Delete task" aria-label="Delete task">x</button>
            //   <div class="card-title">Task 1</div>
            //   <div class="card-meta">Created: 01/01/2023, 03:00 AM</div>
            //   <span class="card-priority low">LOW</span>
            // </article>
            // So, textContent will be a concatenation of these.

            const expectedCard1Content = "xTask 1Created: 01/01/2023, 03:00 AMLOW";
            const expectedCard2Content = "xTask 2Created: 01/01/2023, 03:00 AMMEDIUM";
            const expectedCard3Content = "xTask 3Created: 01/01/2023, 03:00 AMHIGH";


            expect(todoCol.children.length).toBe(1);
            expect(todoCol.children[0].textContent).toBe(expectedCard1Content);

            expect(wipCol.children.length).toBe(1);
            expect(wipCol.children[0].textContent).toBe(expectedCard2Content);

            expect(doneCol.children.length).toBe(1);
            expect(doneCol.children[0].textContent).toBe(expectedCard3Content);
        });
    });
});