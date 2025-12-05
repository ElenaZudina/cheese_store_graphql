(() => {
    // Находим нужные элементы DOM заранее
    const messagesEl = document.getElementById("messages");
    const authorEl = document.getElementById("author");
    const messageEl = document.getElementById("message");
    const sendBtn = document.getElementById("send");
    const feedbackEl = document.getElementById("feedback");
    const statusPill = document.getElementById("status-pill");
    const typingEl = document.getElementById("typing"); // typing indicator

    // Создаем подключение к серверу Socket.io
    const socket = io();

    let typingTimeout; // Таймер для индикатора печати

    //Загружаем ранее выбранное имя из localStorage, если оно было
    const savedName = localStorage.getItem("mkchat:name");
    if (savedName && authorEl instanceof HTMLInputElement) {
        authorEl.value = savedName;
    }

    // Утилита для смены статуса сервера
    const setStatus = (test, online) => {
        statusPill.textContent = test;
        statusPill.classList.toggle("status-pill--online", online);
        statusPill.classList.toggle("status-pill--offline", !online);
    };

    // Форматирование времени в локальный формат
    const formatTime = (timestamp) => {
        try {
            return new Intl.DateTimeFormat(undefined, {
                hour: "2-digit",
                minute: "2-digit",
            }).format(new Date(timestamp));
        } catch {
            return "";
        }
    };

    // Создание DOM-элемента сообщения для вставки в список
    const createMessageElement = (message) => {
        const container = document.createElement("article");
        container.className = "message";
        container.id = `msg-${message.id}`;

        const meta = document.createElement("div");
        meta.className = "message__meta";

        const author = document.createElement("span");
        author.className = "message__author";
        author.textContent = message.author;

        const time = document.createElement("time");
        time.className = "message__time";
        time.textContent = formatTime(message.timestamp);

        meta.append(author, time);

        const text = document.createElement("p");
        text.className = "message__text";
        text.textContent = message.text;

        // Реакции
        const reactionsEl = document.createElement("div");
        reactionsEl.className = "message__reactions";
        if (message.reactions) {
            reactionsEl.textContent = Object.entries(message.reactions)
            .map(([emoji, count]) => `${emoji} ${count}`)
            .join(" ");
        }

        // Кнопки реакций
        const buttonsEl = document.createElement("div");
        buttonsEl.className = "message__reaction-buttons";
        ["👍", "❤️"].forEach((emoji) => {
            const btn = document.createElement("button");
            btn.textContent = emoji;
            btn.addEventListener("click", () => {
                socket.emit("chat:reaction", { messageId: message.id, emoji });
            });
            buttonsEl.appendChild(btn);
        })


        container.append(meta, text, reactionsEl, buttonsEl);
        return container;
    };

    // Рендер всей истории
    const renderMessages = (messages) => {
        messagesEl.innerHTML = "";
        messages.forEach((m) => {
            messagesEl.appendChild(createMessageElement(m));
        });
        messagesEl.scrollTop = messagesEl.scrollHeight;
        };

    // Добавление одного сообщения в конец
    const appendMessage = (message) => {
        messagesEl.appendChild(createMessageElement(message));
        messagesEl.scrollTop = messagesEl.scrollHeight;
    };

    // Показ подсказки об ошибке/успехе
    const showFeedback = (text, isError = false) => {
        feedbackEl.textContent = text;
        feedbackEl.classList.toggle("feedback--error", isError);
    };

    // Получаем историю через REST, чтобы сразу показать уже отправленные сообщения
    const loadHistory = async () => {
        try {
            const response = await fetch("/api/messages");
            if (!response.ok) {
                throw new Error("Failed to load history");
            }

            const data = await response.json();
            renderMessages(data.messages || []);
            showFeedback("Loaded history");
        } catch (error) {
            console.error(error);
            showFeedback("Could not load history", true);
        }
    };

    // Отправка сообщения на сервер
    const sendMessage = () => {
        const author = authorEl.value.trim() || "Anonymous";
        const text = messageEl.value.trim();

        if (!text) {
            showFeedback("Type something before sending", true);
            return
        }

        // Сохраняем имя, чтобы не вводить его каждый раз
        localStorage.setItem("mkchat:name", author);

        sendBtn.disabled = true;
        showFeedback("Sending...");

        socket.emit("chat:send", { author, text }, (err) => {
            sendBtn.disabled = false;
            if (err) {
                showFeedback(err, true);
                return;
            }

            messageEl.value = "";
            messageEl.focus();
            showFeedback("Sent!");
        });
    };

    // Инициализация: загрузка истории и подключения событий UI
    const init = () => {
        loadHistory();

        sendBtn.addEventListener("click", sendMessage);

        messageEl.addEventListener("keydown", (event) => {
            // Отправляем по Ctrl/Cmd + Enter, чтобы было похоже на мессенджеры
            if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
                event.preventDefault();
                sendMessage();
            }
        });

        // typing indicator

        /*// Вместо нескольких слушателей делаем единый контроллер - пыталась решить проблему того, что не индикатор печатания не работает на мобилке
let typing = false;
let typingTimeout;

const sendTyping = () => {
    if (!typing) {
        typing = true;
        socket.emit("chat:typing", { author: authorEl.value.trim() || "Anonymous" });
    }
    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
        typing = false;
        socket.emit("chat:stopTyping", { author: authorEl.value.trim() || "Anonymous" });
    }, 1500);
};

// Ловим любые изменения текста
messageEl.addEventListener("input", sendTyping);
// Ловим окончание фокуса (если мобильная клавиатура скрыта)
messageEl.addEventListener("blur", () => {
    if (typing) {
        typing = false;
        socket.emit("chat:stopTyping", { author: authorEl.value.trim() || "Anonymous" });
    }
});**/

        const triggerTyping = () => {
            const author = authorEl.value.trim() || "Anonymous";
            socket.emit("chat:typing", { author });

            clearTimeout(typingTimeout);
            typingTimeout = setTimeout(() => {
                socket.emit("chat:stopTyping", { author });
            }, 5000);
        };

        messageEl.addEventListener("input", triggerTyping);
        messageEl.addEventListener("focus", triggerTyping);  // если нужно сразу показать typing при касании
        messageEl.addEventListener("blur", () => {
            socket.emit("chat:stopTyping", { author: authorEl.value.trim() || "Anonymous" });
        });
        
        /*messageEl.addEventListener("input", () => {
            const author = authorEl.value.trim() || "Anonymous";
            socket.emit("chat:typing", { author });

            clearTimeout(typingTimeout);
            typingTimeout = setTimeout(() => {
                socket.emit("chat:stopTyping", { author });
            }, 1000);
        });**/

    };

    // Подписка на сокет-события
    socket.on("connect", () => setStatus("Online", true));
    socket.on("disconnect", () => setStatus("Offline", false));

    // Сервер присылает всю историю при подключении
    socket.on("chat:init", (messages) => renderMessages(messages));

    // Новое сообщение  от любого пользователя
    socket.on("chat:new", (message) => appendMessage(message));

    // Если сервер вернул ошибку не через callback
    socket.on("chat:error", (msg) => showFeedback(msg, true));

    // Сервер присылает обновлённое сообщение с реакциями
    socket.on("chat:update", (updatedMessage) => {
        const msgEl = document.getElementById(`msg-${updatedMessage.id}`);
        if (!msgEl) return;

        const reactionsEl = msgEl.querySelector(".message__reactions");
        if (reactionsEl) {
            reactionsEl.textContent = Object.entries(updatedMessage.reactions || {})
                .map(([emoji, count]) => `${emoji} ${count}`)
                .join(" ");
        }
    });

    // Показываем, кто печатает
    socket.on("chat:userTyping", (data) => {
        typingEl.textContent = `${data.author} is typing...`;
    });

    socket.on("chat:userStopTyping", () => {
        typingEl.textContent = "";
    });

    // Запускаме инициализацию, когда DOM готов (скрипт подключен в конце, но на всякий случай)
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();