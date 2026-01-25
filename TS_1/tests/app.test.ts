/**
 * @file Unit tests for src/app.ts functions.
 */

// Import the functions to be tested and spied upon
import * as appModule from '../src/app'; // Import the whole module

// Import the mock objects from the setup file
import { mockContext2D, mockCanvasElement, mockInput, mockGallery } from '../tests/setup-jest'; // Add mockGallery

describe('clearCanvas', () => {
    // Clear mocks before each test in this suite to ensure isolation
    beforeEach(() => {
        jest.clearAllMocks();
        // Set an initial value to the input for clearCanvas test
        mockInput.value = 'initial value';
    });

    it('should clear the canvas and reset the drawing name input', () => {
        // Assert initial state of the input field
        expect(mockInput.value).toBe('initial value');

        // Call the function under test
        appModule.clearCanvas();

        // `getContext` is called during app.ts initialization, not by clearCanvas itself.
        // We only assert that clearRect was called.

        // Assert that `clearRect` was called on the mocked CanvasRenderingContext2D.
        // It should be called once with the correct canvas dimensions.
        expect(mockContext2D.clearRect).toHaveBeenCalledTimes(1);
        expect(mockContext2D.clearRect).toHaveBeenCalledWith(0, 0, mockCanvasElement.width, mockCanvasElement.height);

        // Assert that the input field's value was reset to an empty string.
        expect(mockInput.value).toBe('');
    });
});

describe('saveDrawing', () => {
    let clearCanvasSpy: jest.SpyInstance;
    let loadGallerySpy: jest.SpyInstance;

    // Clear mocks before each test to ensure isolation
    beforeEach(() => {
        jest.clearAllMocks();
        // Reset fetch mock for each test
        (global.fetch as jest.Mock).mockClear();
        // Set default mock implementation for fetch, distinguishing between /save and /images
        (global.fetch as jest.Mock).mockImplementation((url) => {
            if (url === '/save') {
                return Promise.resolve({
                    json: () => Promise.resolve({ message: 'Image saved successfully' }),
                });
            } else if (url === '/images') { // This is for loadGallery calls
                return Promise.resolve({
                    json: () => Promise.resolve([]), // loadGallery expects an array of images
                });
            }
            return Promise.resolve({ json: () => Promise.resolve({}) }); // Default for any other fetch calls
        });
        // Reset alert mock for each test
        (window.alert as jest.Mock).mockClear();
        // Reset input value
        mockInput.value = '';

        // Spy on the actual functions from the imported module
        // These spies will track calls to clearCanvas and loadGallery when called by saveDrawing.
        clearCanvasSpy = jest.spyOn(appModule, 'clearCanvas');
        loadGallerySpy = jest.spyOn(appModule, 'loadGallery');
    });

    afterEach(() => {
        // Restore spies after each test to prevent interference with other tests.
        clearCanvasSpy.mockRestore();
        loadGallerySpy.mockRestore();
    });

    it('should alert if the canvas is empty', async () => {
        // Mock getImageData to return an empty canvas
        (mockContext2D.getImageData as jest.Mock).mockReturnValue({
            data: new Uint8ClampedArray(100 * 100 * 4).fill(0), // All transparent/empty pixels
        });

        // Call the function
        await appModule.saveDrawing();

        // Expect an alert and no fetch call
        expect(window.alert).toHaveBeenCalledTimes(1);
        expect(window.alert).toHaveBeenCalledWith('Нарисуйте что-нибудь перед сохранением!');
        expect(global.fetch).not.toHaveBeenCalled();
        expect(clearCanvasSpy).not.toHaveBeenCalled(); // clearCanvas should not be called
        expect(loadGallerySpy).not.toHaveBeenCalled(); // loadGallery should not be called
    });

    it('should save drawing if the canvas is not empty and input has a name', async () => {
        // Mock getImageData to return a non-empty canvas
        (mockContext2D.getImageData as jest.Mock).mockReturnValue({
            data: new Uint8ClampedArray(100 * 100 * 4).fill(1), // Not all zeros
        });
        // Mock toDataURL
        (mockCanvasElement.toDataURL as jest.Mock).mockReturnValue('data:image/png;base64,dummy_image_data');

        // Set input value
        mockInput.value = 'My Awesome Drawing';

        // Call the function
        await appModule.saveDrawing();

        // Expect fetch to be called for /save and then for /images by loadGallery
        expect(global.fetch).toHaveBeenCalledTimes(2);
        expect(global.fetch).toHaveBeenCalledWith('/save', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ image: 'data:image/png;base64,dummy_image_data', name: 'My Awesome Drawing' }),
        });
        // Verify that loadGallery also made a fetch call to /images
        expect(global.fetch).toHaveBeenCalledWith('/images');


        // Expect alert not to be called
        expect(window.alert).not.toHaveBeenCalled();

        // Expect clearCanvas and loadGallery to be called
        expect(clearCanvasSpy).toHaveBeenCalledTimes(1);
        expect(loadGallerySpy).toHaveBeenCalledTimes(1);
    });

    it('should save drawing with "Untitled" if canvas is not empty and input has no name', async () => {
        // Mock getImageData to return a non-empty canvas
        (mockContext2D.getImageData as jest.Mock).mockReturnValue({
            data: new Uint8ClampedArray(100 * 100 * 4).fill(1), // Not all zeros
        });
        // Mock toDataURL
        (mockCanvasElement.toDataURL as jest.Mock).mockReturnValue('data:image/png;base64,dummy_image_data');

        // Ensure input is empty
        mockInput.value = '';

        // Call the function
        await appModule.saveDrawing();

        // Expect fetch to be called for /save and then for /images by loadGallery
        expect(global.fetch).toHaveBeenCalledTimes(2);
        expect(global.fetch).toHaveBeenCalledWith('/save', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ image: 'data:image/png;base64,dummy_image_data', name: 'Untitled' }),
        });
        // Verify that loadGallery also made a fetch call to /images
        expect(global.fetch).toHaveBeenCalledWith('/images');

        // Expect alert not to be called
        expect(window.alert).not.toHaveBeenCalled();

        // Expect clearCanvas and loadGallery to be called
        expect(clearCanvasSpy).toHaveBeenCalledTimes(1);
        expect(loadGallerySpy).toHaveBeenCalledTimes(1);
    });
});

describe('deleteDrawing', () => {
    let loadGallerySpy: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        (global.fetch as jest.Mock).mockClear();
        // Mock fetch for DELETE /images/:filename and GET /images (from loadGallery)
        (global.fetch as jest.Mock).mockImplementation((url, options) => {
            if (url.startsWith('/images/') && options?.method === 'DELETE') {
                return Promise.resolve({
                    json: () => Promise.resolve({ message: 'Image deleted successfully' }),
                });
            } else if (url === '/images' && options === undefined) { // GET /images for loadGallery
                return Promise.resolve({
                    json: () => Promise.resolve([]),
                });
            }
            return Promise.resolve({ json: () => Promise.resolve({}) });
        });
        loadGallerySpy = jest.spyOn(appModule, 'loadGallery');
    });

    afterEach(() => {
        loadGallerySpy.mockRestore();
    });

    it('should send a DELETE request to delete a specific drawing and reload gallery', async () => {
        const filename = 'my_drawing.png';
        await appModule.deleteDrawing(filename);

        // Expect fetch to be called twice: once for delete, once for loadGallery
        expect(global.fetch).toHaveBeenCalledTimes(2);
        expect(global.fetch).toHaveBeenCalledWith(`/images/${filename}`, {
            method: 'DELETE'
        });
        expect(global.fetch).toHaveBeenCalledWith('/images'); // From loadGallery

        expect(loadGallerySpy).toHaveBeenCalledTimes(1);
    });
});

describe('clearGallery', () => {
    let loadGallerySpy: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        (global.fetch as jest.Mock).mockClear();
        // Mock fetch for DELETE /images and GET /images (from loadGallery)
        (global.fetch as jest.Mock).mockImplementation((url, options) => {
            if (url === '/images' && options?.method === 'DELETE') {
                return Promise.resolve({
                    json: () => Promise.resolve({ message: 'Gallery is cleared successfully' }),
                });
            } else if (url === '/images' && options === undefined) { // GET /images for loadGallery
                return Promise.resolve({
                    json: () => Promise.resolve([]),
                });
            }
            return Promise.resolve({ json: () => Promise.resolve({}) });
        });
        loadGallerySpy = jest.spyOn(appModule, 'loadGallery');
    });

    afterEach(() => {
        loadGallerySpy.mockRestore();
    });

    it('should send a DELETE request to clear the entire gallery and reload gallery', async () => {
        await appModule.clearGallery();

        // Expect fetch to be called twice: once for clear, once for loadGallery
        expect(global.fetch).toHaveBeenCalledTimes(2);
        expect(global.fetch).toHaveBeenCalledWith('/images', {
            method: 'DELETE'
        });
        expect(global.fetch).toHaveBeenCalledWith('/images'); // From loadGallery

        expect(loadGallerySpy).toHaveBeenCalledTimes(1);
    });
});

describe('loadGallery', () => {
    // Spy on deleteDrawing to ensure it's wired correctly
    let deleteDrawingSpy: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        (global.fetch as jest.Mock).mockClear();
        deleteDrawingSpy = jest.spyOn(appModule, 'deleteDrawing');
        // Reset mockGallery's appendChild mock
        (mockGallery.appendChild as jest.Mock).mockClear();
        mockGallery.innerHTML = ''; // Ensure it's reset for tests
    });

    afterEach(() => {
        deleteDrawingSpy.mockRestore();
    });

    it('should clear the gallery and display no images if fetch returns an empty array', async () => {
        (global.fetch as jest.Mock).mockImplementationOnce(() =>
            Promise.resolve({
                json: () => Promise.resolve([]),
            })
        );

        await appModule.loadGallery();

        expect(global.fetch).toHaveBeenCalledTimes(1);
        expect(global.fetch).toHaveBeenCalledWith('/images');
        expect(mockGallery.innerHTML).toBe(''); // Should clear the innerHTML
        expect(mockGallery.appendChild).not.toHaveBeenCalled(); // No images appended
    });

    it('should populate the gallery with images and delete buttons if fetch returns images', async () => {
        const imagesData = ['image1.png', 'image2.png'];
        (global.fetch as jest.Mock).mockImplementationOnce(() =>
            Promise.resolve({
                json: () => Promise.resolve(imagesData),
            })
        );

        await appModule.loadGallery();

        expect(global.fetch).toHaveBeenCalledTimes(1);
        expect(global.fetch).toHaveBeenCalledWith('/images');
        expect(mockGallery.innerHTML).toBe(''); // Should clear the innerHTML before appending

        // Expect appendChild to be called once for each image container
        expect(mockGallery.appendChild).toHaveBeenCalledTimes(imagesData.length);

        // Iterate through each call to appendChild and inspect the passed element
        for (let i = 0; i < imagesData.length; i++) {
            const appendedDiv = (mockGallery.appendChild as jest.Mock).mock.calls[i][0] as HTMLDivElement;
            expect(appendedDiv.className).toBe('gallery-item');

            // Find img element
            const imgElement = appendedDiv.querySelector('img') as HTMLImageElement;
            expect(imgElement).toBeDefined();
            expect(imgElement.src).toContain(`img/${imagesData[i]}`); // Check src for image path

            // Find name element
            const nameElement = appendedDiv.querySelector('.image-name') as HTMLParagraphElement;
            expect(nameElement).toBeDefined();
            expect(nameElement.textContent).toBe(imagesData[i].replace(/\.png$/i, ''));

            // Find delete button
            const deleteButton = appendedDiv.querySelector('.delete-btn') as HTMLButtonElement;
            expect(deleteButton).toBeDefined();

            // Simulate click on delete button and verify deleteDrawing is called
            deleteButton.click();
            expect(deleteDrawingSpy).toHaveBeenCalledWith(imagesData[i]);
            deleteDrawingSpy.mockClear(); // Clear mock after each click check to not accumulate
        }
    });
});