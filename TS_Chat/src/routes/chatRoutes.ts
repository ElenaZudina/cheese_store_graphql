import { Router } from "express";
import { chatController } from "../controllers/chatController";

// Роутер слоя Controller для REST-эндпоинтов
const router = Router();

// Отдаем историю сообщений
router.get("/api/messages", chatController.getMessages);

// Добавление реакции
router.post("/api/reaction", chatController.addReaction);

export default router;