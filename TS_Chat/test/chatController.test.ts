import { Request, Response } from "express";
import { chatController } from "../src/controllers/chatController";
import { chatModel } from "../src/models/chatMessage";

// Mock the chatModel to control its behavior in tests
jest.mock("../src/models/chatMessage", () => ({
    chatModel: {
        getAll: jest.fn(),
        addReaction: jest.fn(),
    },
}));

describe("ChatController", () => {
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;

    beforeEach(() => {
        // Reset mocks before each test
        jest.clearAllMocks();

        // Initialize mockRequest and mockResponse for each test
        mockRequest = {};
        mockResponse = {
            json: jest.fn(),
            status: jest.fn().mockReturnThis(), // Allow chaining .status().json()
        };
    });

    // Test suite for the getMessages method
    describe("getMessages", () => {
        test("should return all messages with status 200", () => {
            const mockMessages = [{ id: 1, author: "User1", text: "Hello", timestamp: 123 }];
            // Mock chatModel.getAll to return a predefined array of messages
            (chatModel.getAll as jest.Mock).mockReturnValue(mockMessages);

            chatController.getMessages(mockRequest as Request, mockResponse as Response);

            // Expect chatModel.getAll to have been called
            expect(chatModel.getAll).toHaveBeenCalledTimes(1);
            // Expect response status to be 200 (default for res.json)
            expect(mockResponse.json).toHaveBeenCalledWith({ messages: mockMessages });
        });
    });

    // Test suite for the addReaction method
    describe("addReaction", () => {
        test("should return 400 if messageId is missing", () => {
            mockRequest.body = { emoji: "👍" }; // messageId is missing

            chatController.addReaction(mockRequest as Request, mockResponse as Response);

            // Expect status 400 and an error message
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith({ error: "mesageId и emoji обязательны" });
            // Ensure chatModel.addReaction was not called
            expect(chatModel.addReaction).not.toHaveBeenCalled();
        });

        test("should return 400 if emoji is missing", () => {
            mockRequest.body = { messageId: 1 }; // emoji is missing

            chatController.addReaction(mockRequest as Request, mockResponse as Response);

            // Expect status 400 and an error message
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith({ error: "mesageId и emoji обязательны" });
            // Ensure chatModel.addReaction was not called
            expect(chatModel.addReaction).not.toHaveBeenCalled();
        });

        test("should return 404 if message is not found", () => {
            mockRequest.body = { messageId: 999, emoji: "👍" };
            // Mock chatModel.addReaction to return null, indicating message not found
            (chatModel.addReaction as jest.Mock).mockReturnValue(null);

            chatController.addReaction(mockRequest as Request, mockResponse as Response);

            // Expect chatModel.addReaction to be called with correct parameters
            expect(chatModel.addReaction).toHaveBeenCalledWith(999, "👍");
            // Expect status 404 and an error message
            expect(mockResponse.status).toHaveBeenCalledWith(404);
            expect(mockResponse.json).toHaveBeenCalledWith({ error: "Сообщение не найдено" });
        });

        test("should return the updated message with status 200 if successful", () => {
            const updatedMessage = {
                id: 1,
                author: "User1",
                text: "Hello",
                timestamp: 123,
                reactions: { "👍": 1 },
            };
            mockRequest.body = { messageId: 1, emoji: "👍" };
            // Mock chatModel.addReaction to return the updated message
            (chatModel.addReaction as jest.Mock).mockReturnValue(updatedMessage);

            chatController.addReaction(mockRequest as Request, mockResponse as Response);

            // Expect chatModel.addReaction to be called with correct parameters
            expect(chatModel.addReaction).toHaveBeenCalledWith(1, "👍");
            // Expect status 200 and the updated message
            expect(mockResponse.json).toHaveBeenCalledWith({ message: updatedMessage });
            expect(mockResponse.status).not.toHaveBeenCalledWith(404); // Ensure 404 is not sent
        });
    });
});
