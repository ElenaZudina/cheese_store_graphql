import { Server as SocketServer, Socket } from "socket.io";
import { ChatMessage, chatModel } from "../models/chatMessage";

// Сервис для настройки Socket.io  и обработки событий клиентов
export class SocketService {
    constructor(private readonly io: SocketServer) {}

    // Подписываемся на события подключения и настраиваем слушатели
    public init(): void {
        this.io.on("connection", (socket: Socket) => {
            // Сообщаем в логи, кто подключился (по id сокета)
            console.log(`Игрок подключился: ${socket.id}`);

            // Отдаем пользователю текущую историю сообщений
            socket.emit("chat:init", chatModel.getAll());

            // Навешиваем обработчик отправки сообщений
            this.handleSendMessage(socket);
            this.handleAddReaction(socket); // поключаем реакции
            this.handleTyping(socket); // подключаем индиактор печатания

            // При отключении просто логируемЖ дополнительной логики пока нет
            socket.on("disconnect", () => {
                console.log(`Игрок отключился: ${socket.id}`);
            });
        });
    }

    // Обработка пользовательского события отправки нового сообщения
    private handleSendMessage(socket: Socket): void {
        socket.on(
            "chat:send",
            (payload: { author: string; text: string }, callback?: (err?: string) => void) => {
                try {
                    // Сохраняем собщение через модель; она же валидирует текст
                    const message: ChatMessage = chatModel.add(payload.author, payload.text);

                    // Рассылаем всем подключенным клиентам
                    this.io.emit("chat:new", message);
                    
                    // Подтверждаем отправителю успех (можно обновить UI)
                    if (callback) {
                        callback();
                    }
                } catch (error) {
                    const message = 
                        error instanceof Error ? error.message : "Не удалось отправить сообщение";

                    // Отдаем ошибку отправителю, чтобы показать подсказку на клиенте
                    if (callback) {
                        callback(message);
                    } else {
                        socket.emit("chat:error", message);
                    }
                }
            }
        );
    }
    // Обработка реакций на сообщения
    private handleAddReaction(socket: Socket): void {
        socket.on(
            "chat:reaction",
            (payload: { messageId: number; emoji: string }, callback?: (err?: string) => void) => {
                try {
                    const { messageId, emoji} = payload;
                    const updatedMessage: ChatMessage | null = chatModel.addReaction(messageId, emoji);
                    if (!updatedMessage) throw new Error("Сообщение не найдено");

                    this.io.emit("chat:update", updatedMessage);
                    if (callback) callback();
                } catch (err) {
                    const msg = err instanceof Error ? err.message : "Не удалось добавить реакцию";
                    if (callback) callback(msg);
                    else socket.emit("chat:error", msg)
                }
            }
        );
    }
    // Обработка индикатора "пользователь печатает"
    private handleTyping(socket: Socket): void {
        socket.on(
            "chat:typing", 
            (payload: { author: string }) => {
                socket.broadcast.emit("chat:userTyping", payload);
            });
            socket.on("chat:stopTyping", 
                (payload: { author: string }) => {
                    socket.broadcast.emit("chat:userStopTyping", payload);
                });
    }
}