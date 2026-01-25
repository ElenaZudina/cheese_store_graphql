/**
 * @file Global Jest setup file for mocking DOM elements before module imports.
 *       This ensures that modules like `app.ts` that access DOM elements
 *       at the top level can be properly tested.
 */

// Declare global mock objects that will be used across tests.
// These are defined globally so that `app.ts` can pick them up when imported.

// Explicitly type mockContext2D as CanvasRenderingContext2D
export const mockContext2D: CanvasRenderingContext2D = {
    clearRect: jest.fn(),
    getImageData: jest.fn(), // Add getImageData mock
    // Add other required CanvasRenderingContext2D properties/methods here if needed by app.ts
    // For now, clearRect is the only one used by clearCanvas.
    canvas: {} as HTMLCanvasElement, // Minimal required property to satisfy the interface
} as unknown as CanvasRenderingContext2D; // Cast to satisfy all properties of CanvasRenderingContext2D

// Explicitly type mockCanvasElement as HTMLCanvasElement
export const mockCanvasElement: HTMLCanvasElement = {
    getContext: jest.fn((contextType: string) => {
        if (contextType === '2d') {
            return mockContext2D;
        }
        return null; // Return null for other context types
    }) as unknown as (contextId: "2d", options?: CanvasRenderingContext2DSettings | undefined) => CanvasRenderingContext2D | null,
    width: 100, // Dummy width
    height: 100, // Dummy height
    // Add addEventListener to mock events on the canvas
    addEventListener: jest.fn(),
    // Add other required HTMLCanvasElement properties/methods here if needed by app.ts
    // Such as `toDataURL` for `saveDrawing`.
    toDataURL: jest.fn(),
    id: 'canvas', // Add id property as it's often accessed
} as unknown as HTMLCanvasElement; // Cast to satisfy all properties of HTMLCanvasElement

// Explicitly type mockInput as HTMLInputElement
export const mockInput: HTMLInputElement = {
    value: 'initial value', // Dummy initial value for input
    id: 'name', // Add id property
    addEventListener: jest.fn(), // Add addEventListener
} as unknown as HTMLInputElement; // Cast to satisfy all properties of HTMLInputElement

// Also mock other elements that have event listeners attached
export const mockNewBtn: HTMLButtonElement = {
    addEventListener: jest.fn(),
    id: 'newBtn',
} as unknown as HTMLButtonElement;

export const mockColorSwatches: NodeListOf<HTMLElement> = [
    { addEventListener: jest.fn(), classList: { add: jest.fn(), remove: jest.fn() }, dataset: { color: '#FF0000' } } as unknown as HTMLElement,
    { addEventListener: jest.fn(), classList: { add: jest.fn(), remove: jest.fn() }, dataset: { color: '#00FF00' } } as unknown as HTMLElement,
] as unknown as NodeListOf<HTMLElement>; // Cast to NodeListOf<HTMLElement>

export const mockColorPicker: HTMLInputElement = {
    addEventListener: jest.fn(),
    id: 'colorPicker',
    value: '#000000',
} as unknown as HTMLInputElement;

export const mockBrushSize: HTMLInputElement = {
    addEventListener: jest.fn(),
    id: 'brushSize',
    value: '5',
} as unknown as HTMLInputElement;

export const mockBrushSizeValue: HTMLSpanElement = {
    textContent: '5',
    id: 'brushSizeValue',
} as unknown as HTMLSpanElement;

export const mockSaveBtn: HTMLButtonElement = {
    addEventListener: jest.fn(),
    id: 'saveBtn',
} as unknown as HTMLButtonElement;

export const mockClearGalleryBtn: HTMLButtonElement = {
    addEventListener: jest.fn(),
    id: 'clearGalleryBtn',
} as unknown as HTMLButtonElement;

export const mockGallery: HTMLDivElement = {
    innerHTML: '',
    id: 'gallery',
    appendChild: jest.fn(),
} as unknown as HTMLDivElement;


// Spy on `document.getElementById` to return our mock elements.
// This mock is set up once before any test files are run,
// ensuring that `app.ts` receives our controlled mocks when it calls `document.getElementById`.
jest.spyOn(document, 'getElementById').mockImplementation((id) => {
    switch (id) {
        case 'canvas':
            return mockCanvasElement;
        case 'name':
            return mockInput;
        case 'newBtn':
            return mockNewBtn;
        case 'colorPicker':
            return mockColorPicker;
        case 'brushSize':
            return mockBrushSize;
        case 'brushSizeValue':
            return mockBrushSizeValue;
        case 'saveBtn':
            return mockSaveBtn;
        case 'clearGalleryBtn':
            return mockClearGalleryBtn;
        case 'gallery':
            return mockGallery;
        // Add other elements as needed for future tests.
        default:
            // Return null for un-mocked IDs, similar to how getElementById behaves for non-existent elements.
            return null;
    }
});

// Mock document.querySelectorAll as well
jest.spyOn(document, 'querySelectorAll').mockImplementation((selector: string) => {
    if (selector === '.color-swatch') {
        return mockColorSwatches;
    }
    return [] as unknown as NodeListOf<HTMLElement>;
});

// Mock window.alert
jest.spyOn(window, 'alert').mockImplementation(() => {});

// Mock the global fetch function
global.fetch = jest.fn(() =>
    Promise.resolve({
        json: () => Promise.resolve([]), // Default to returning an empty array for image list
    })
) as jest.Mock;

// Restore all mocks after all tests are finished.
// This ensures that subsequent test runs or other parts of the system are not affected.
afterAll(() => {
    jest.restoreAllMocks();
});