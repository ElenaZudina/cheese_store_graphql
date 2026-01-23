import { ChatModel, ChatMessage } from "../src/models/chatMessage";

describe("ChatModel", () => {
    let chatModel: ChatModel;

    beforeEach(() => {
        // Create a new instance of ChatModel before each test to ensure isolation
        chatModel = new ChatModel();
        // Reset the nextId counter for consistent test IDs
        (chatModel as any).nextId = 1; 
    });

    // Test for getAll method
    test("getAll should return an empty array initially", () => {
        // Expect that initially there are no messages
        expect(chatModel.getAll()).toEqual([]);
    });

    test("getAll should return a copy of the messages array", () => {
        // Add a message
        chatModel.add("TestAuthor", "TestMessage");
        const messages1 = chatModel.getAll();
        const messages2 = chatModel.getAll();

        // Check if the content is the same
        expect(messages1).toEqual(messages2);
        // Check if the arrays are different instances
        expect(messages1).not.toBe(chatModel["messages"]);
    });

    // Tests for add method
    describe("add", () => {
        test("should add a new message with unique ID and correct properties", () => {
            const initialTime = Date.now();
            const message = chatModel.add("Author1", "Text1");

            // Expect message to have correct properties
            expect(message).toMatchObject({
                id: 1,
                author: "Author1",
                text: "Text1",
            });
            // Expect timestamp to be close to initial time
            expect(message.timestamp).toBeGreaterThanOrEqual(initialTime);
            expect(chatModel.getAll()).toHaveLength(1);
        });

        test("should trim author and text", () => {
            const message = chatModel.add("  Author2  ", "  Text2  ");
            // Expect author and text to be trimmed
            expect(message.author).toBe("Author2");
            expect(message.text).toBe("Text2");
        });

        test("should default author to 'Anonymous' if empty", () => {
            const message = chatModel.add("", "Text3");
            // Expect author to be 'Anonymous'
            expect(message.author).toBe("Anonymous");
        });

        test("should throw an error if text is empty", () => {
            // Expect an error when adding an empty text message
            expect(() => chatModel.add("Author4", "")).toThrow("Текст сообщения пуст");
            expect(chatModel.getAll()).toHaveLength(0); // No message should be added
        });

        test("should enforce character limits for author and text", () => {
            const longAuthor = "a".repeat(40); // 40 characters
            const longText = "b".repeat(600); // 600 characters
            const message = chatModel.add(longAuthor, longText);

            // Expect author and text to be truncated
            expect(message.author).toHaveLength(30);
            expect(message.text).toHaveLength(500);
        });

        test("should remove the oldest message if maxMessages limit is exceeded", () => {
            // Set maxMessages to a small number for testing
            (chatModel as any).maxMessages = 2;

            chatModel.add("A", "1");
            chatModel.add("B", "2");
            const messageC = chatModel.add("C", "3");

            // Expect only 2 messages to be present
            expect(chatModel.getAll()).toHaveLength(2);
            // Expect the oldest message (A) to be removed, and B, C remaining
            expect(chatModel.getAll()[0].text).toBe("2");
            expect(chatModel.getAll()[1].text).toBe("3");
        });
    });

    // Tests for addReaction method
    describe("addReaction", () => {
        test("should add a new reaction to an existing message", () => {
            const message = chatModel.add("Author1", "Text1");
            const updatedMessage = chatModel.addReaction(message.id, "👍");

            // Expect message to have reactions
            expect(updatedMessage).toBeDefined();
            expect(updatedMessage?.reactions).toEqual({ "👍": 1 });
        });

        test("should increment reaction count if emoji already exists", () => {
            const message = chatModel.add("Author1", "Text1");
            chatModel.addReaction(message.id, "👍");
            const updatedMessage = chatModel.addReaction(message.id, "👍");

            // Expect reaction count to be 2
            expect(updatedMessage?.reactions).toEqual({ "👍": 2 });
        });

        test("should create the reactions object if it doesn't exist", () => {
            const message = chatModel.add("Author1", "Text1");
            const updatedMessage = chatModel.addReaction(message.id, "👍");

            // Expect reactions object to be created
            expect(updatedMessage?.reactions).toBeDefined();
        });

        test("should return null if the message is not found", () => {
            // Expect null for a non-existent message ID
            const updatedMessage = chatModel.addReaction(999, "👍");
            expect(updatedMessage).toBeNull();
        });

        test("should handle multiple different emojis on the same message", () => {
            const message = chatModel.add("Author1", "Text1");
            chatModel.addReaction(message.id, "👍");
            chatModel.addReaction(message.id, "👎");
            const updatedMessage = chatModel.addReaction(message.id, "👍");
        
            expect(updatedMessage?.reactions).toEqual({ "👍": 2, "👎": 1 });
        });
    });
});