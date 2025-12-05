## 🇬🇧 English
# Chatts

Simple chat application using **Express**, **Socket.io**, and **TypeScript (MVC)**. Inspired by Mario Game style.

## Dependencies

- **cors** (2.8.5) – allows the web server to handle requests from other domains (Cross-Origin Resource Sharing).
- **express** (4.18.2) – a framework for creating a web server and REST API.
- **ngrok** (5.0.0-beta.2) – creates a public tunnel to the local server, so you can test the chat outside the local network.
- **socket.io** (4.7.5) – provides real-time, two-way communication between the client and server.

## DevDependencies

- **typescript** – TypeScript compiler to JavaScript.
- **ts-node** – allows running TypeScript files directly without precompiling.
- **nodemon** – automatically restarts the server on code changes.
- `@types/*` – TypeScript type definitions for the corresponding libraries.

## Install Dependencies

```bash
npm install
```

## Build the Application

### Development Mode
No build is required.

### Production Mode

```bash
npm run build
```

The compiled files will appear in the dist folder.

## Run the Application

### Development Mode

```bash
npm run dev
```

The app will be available at: http://localhost:3000

### Production Mode

```bash
npm start
```

## Working with ngrok

To make the project accessible outside your local network:
1. Authorize ngrok:

```bash
npx ngrok config add-authtoken YOUR_TOKEN
```

2. Start the public tunnel:

```bash
npm run tunnel
```

After starting, the terminal will show a public URL where the chat can be accessed.

## Features

- Sending and receiving messages in real time

- "Like" buttons for messages

- "Typing…" indicator when a user is typing

- Supports multiple users simultaneously

## How to Use

1. Start the server in development mode:

```bash
npm run dev
```

2. Open [http://localhost:3000](http://localhost:3000) in your browser.

3. To test multiple users, open the page in multiple tabs or on different devices.

4. To make the chat accessible outside your local network, use ngrok:

```bash
npm run tunnel
```
and share the public URL from the terminal.

## Project Structure

TS_Chat/
├─ public/ # Frontend: HTML/CSS templates, client-side script, Socket.io connection
├─ src/
│ ├─ controllers/ # Handles HTTP requests and Socket.io events
│ ├─ models/ # Data models
│ ├─ services/ # socketService.ts — module for working with Socket.io on the server
│ ├─ server.ts # Entry point of the application
├─ dist/ # Compiled code after building (npm run build)
├─ .gitignore # Files and folders ignored by Git
├─ package.json
├─ tsconfig.json
└─ README.md


## 🇷🇺 Русский

# Chatts

Простой чат, использующий **Express**, **Socket.io**, and **TypeScript (MVC)**. В стиле игры Mario. 


## Зависимости

- **cors** (2.8.5) – позволяет веб-серверу обрабатывать запросы с других доменов (Cross-Origin Resource Sharing).
- **express** (4.18.2) – фреймворк для создания веб-сервера и REST API.
- **ngrok** (5.0.0-beta.2) – создаёт публичный туннель к локальному серверу, чтобы тестировать чат вне локальной сети.
- **socket.io** (4.7.5) – обеспечивает двустороннюю коммуникацию в реальном времени между клиентом и сервером.

## DevDependencies

- **typescript** – компилятор TypeScript в JavaScript.
- **ts-node** – позволяет запускать TypeScript напрямую без предварительной компиляции.
- **nodemon** – автоматически перезапускает сервер при изменениях в коде.
- `@types/*` – типы для TypeScript для соответствующих библиотек.

## Установка зависимостей

```bash
npm install
```

## Сборка приложения

### В режиме разработки сборка не требуется

### В продакшн нужно собрать проект командой:

```bash
npm run build
```

Скомпилированные файлы появятся в папке dist.

## Запуск приложения

### Режим разработки

```bash
npm run dev
```

Приложение будет доступно по адресу: [http://localhost:3000](http://localhost:3000)

### Продакшн

```bash
npm start
```

## Работа с ngrok 

Для того чтобы проект был доступен извне (не только локально), используем ngrok.
1. Авторизация ngrok:

```bash
npx ngrok config add-authtoken ТОКЕН
```

2. Запуск публичного туннеля:

```bash
npm run tunnel
```

После запуска в терминале появится публичный URL, по которому можно получить доступ к чату.

## Функционал

- Отправка и получение сообщений в реальном времени

- Кнопки «Лайк» для сообщений

- Индикатор «Печатает…» при наборе текста

- Поддержка нескольких пользователей одновременно

## Как пользоваться

1. Запустить сервер в режиме разработки:

```bash
npm run dev
```

2. Открыть [http://localhost:3000](http://localhost:3000) в браузере.

3. Для тестирования нескольких пользователей можно открыть страницу в нескольких вкладках или на разных устройствах.

4. Чтобы сделать чат доступным вне локальной сети, использовать ngrok:

```bash
npm run tunnel
```
и поделиться публичной ссылкой из терминала.

## Структура проекта

TS_Chat/
├─ public/               # Фронтенд: HTML/CSS шаблоны, скрипт для клиента, подключение к Socket.io
├─ src/
│  ├─ controllers/       # Логика обработки HTTP-запросов и событий Socket.io
│  ├─ models/            # Модели данных
│  ├─ services/          # socketService.ts — модуль для работы с Socket.io на сервере
│  ├─ server.ts          # Точка входа приложения
├─ dist/                 # Скомпилированный код после сборки (`npm run build`)
├─ .gitignore            # Файлы и папки, которые Git будет игнорировать
├─ package.json
├─ tsconfig.json
└─ README.md


