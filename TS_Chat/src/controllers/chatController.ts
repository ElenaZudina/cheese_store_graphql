import { Request, Response } from "express";
import { chatModel } from "../models/chatMessage";

// Контроллер инкапсулирует работу с моделью и HTTP
class ChatController {

    public getMessages = (_req: Request, res: Response): void => {
        const messages = chatModel.getAll();
        res.json({ messages });
    };

    // Новый метод для добавления реакции
    public addReaction = (req: Request, res: Response): void => {
        const { messageId, emoji } = req.body;

        if (!messageId || !emoji) {
            res.status(400).json({ error: "mesageId и emoji обязательны" });
            return;
        }
        const updated = chatModel.addReaction(Number(messageId), emoji);

        if(!updated) {
            res.status(404).json({ error: "Сообщение не найдено" });
            return;
        }
        res.json({ message: updated });
    };
}

export const chatController = new ChatController();

