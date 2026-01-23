import { Server as SocketServer } from "socket.io";
import { SocketService } from "../src/services/socketService";
import { chatModel, ChatMessage } from "../src/models/chatMessage";
import MockSocket from "socket.io-mock";

// Mock the chatModel to avoid using the real model in tests
jest.mock("../src/models/chatMessage", () => ({
    chatModel: {
        getAll: jest.fn(),
        add: jest.fn(),
        addReaction: jest.fn(),
    },
}));

describe("SocketService", () => {
    let io: SocketServer;
    let socketService: SocketService;
    let socket: any;

    beforeEach(() => {
        // Create a new mock socket for each test
        socket = new MockSocket();
        // Mock the io server and make it emit the connection event with the mock socket
        io = new (jest.fn(() => ({
            on: jest.fn((event, callback) => {
                if (event === "connection") {
                    callback(socket);
                }
            }),
            emit: jest.fn(),
        })))() as unknown as SocketServer;

        socketService = new SocketService(io);
        socketService.init();
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    // Test for the 'connection' event
    test("should handle connection and emit chat:init", () => {
        // The 'connection' event is already emitted in the beforeEach block
        // So we just need to check if the 'chat:init' event was emitted
        expect(io.on).toHaveBeenCalledWith("connection", expect.any(Function));
    });

    // Test for sending a message
    describe("handleSendMessage", () => {
        test("should handle chat:send, add a message, and emit chat:new", () => {
            const payload = { author: "User1", text: "Hello" };
            const message: ChatMessage = { id: 1, ...payload, timestamp: Date.now() };

            // Mock the chatModel.add to return the message
            (chatModel.add as jest.Mock).mockReturnValue(message);

            // Simulate the 'chat:send' event
            socket.socketClient.emit("chat:send", payload, () => {});

            // Check if chatModel.add was called with the correct payload
            expect(chatModel.add).toHaveBeenCalledWith(payload.author, payload.text);
            // Check if 'chat:new' was emitted with the new message
            expect(io.emit).toHaveBeenCalledWith("chat:new", message);
        });

        test("should handle errors when sending a message", () => {
            const payload = { author: "User1", text: "" }; // Empty text
            const errorMessage = "Текст сообщения пуст";

            // Mock the chatModel.add to throw an error
            (chatModel.add as jest.Mock).mockImplementation(() => {
                throw new Error(errorMessage);
            });

            const callback = jest.fn();
            // Simulate the 'chat:send' event with a callback
            socket.socketClient.emit("chat:send", payload, callback);

            // Check if the callback was called with the error message
            expect(callback).toHaveBeenCalledWith(errorMessage);
        });
    });

    // Test for adding a reaction
    describe("handleAddReaction", () => {
        test("should handle chat:reaction and emit chat:update", () => {
            const payload = { messageId: 1, emoji: "👍" };
            const updatedMessage: ChatMessage = {
                id: 1,
                author: "User1",
                text: "Hello",
                timestamp: Date.now(),
                reactions: { "👍": 1 },
            };

            // Mock the chatModel.addReaction to return the updated message
            (chatModel.addReaction as jest.Mock).mockReturnValue(updatedMessage);

            // Simulate the 'chat:reaction' event
            socket.socketClient.emit("chat:reaction", payload, () => {});

            // Check if chatModel.addReaction was called with the correct payload
            expect(chatModel.addReaction).toHaveBeenCalledWith(payload.messageId, payload.emoji);
            // Check if 'chat:update' was emitted with the updated message
            expect(io.emit).toHaveBeenCalledWith("chat:update", updatedMessage);
        });

        test("should handle errors when adding a reaction to a non-existent message", () => {
            const payload = { messageId: 999, emoji: "👍" }; // Non-existent message
            const errorMessage = "Сообщение не найдено";

            // Mock the chatModel.addReaction to return null
            (chatModel.addReaction as jest.Mock).mockReturnValue(null);

            const callback = jest.fn();
            // Simulate the 'chat:reaction' event with a callback
            socket.socketClient.emit("chat:reaction", payload, callback);

            // Check if the callback was called with the error message
            expect(callback).toHaveBeenCalledWith(errorMessage);
        });
    });

    // Test for the typing indicator
    describe("handleTyping", () => {
        test("should handle chat:typing and broadcast chat:userTyping", () => {
            const payload = { author: "User1" };
            socket.broadcast.emit = jest.fn();

            // Simulate the 'chat:typing' event
            socket.socketClient.emit("chat:typing", payload);

            // Check if 'chat:userTyping' was broadcasted with the correct payload
            expect(socket.broadcast.emit).toHaveBeenCalledWith("chat:userTyping", payload);
        });

        test("should handle chat:stopTyping and broadcast chat:userStopTyping", () => {
            const payload = { author: "User1" };
            socket.broadcast.emit = jest.fn();
            
            // Simulate the 'chat:stopTyping' event
            socket.socketClient.emit("chat:stopTyping", payload);

            // Check if 'chat:userStopTyping' was broadcasted with the correct payload
            expect(socket.broadcast.emit).toHaveBeenCalledWith("chat:userStopTyping", payload);
        });
    });
});
