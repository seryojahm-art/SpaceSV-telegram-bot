# SpaceSV Telegram Bot

## Языки / Լեզուներ / Languages

Русский, Հայերեն и English. Язык определяется по настройкам Telegram; его также можно сменить командой /language.

## Развёртывание на Render

1. В Render создай новый Web Service и подключи репозиторий ser yoz jahm-art/SpaceSV-telegram-bot.
2. Runtime: Node.
3. Build Command: npm install
4. Start Command: npm start
5. Health Check Path: /health

## Переменные окружения Render

Добавь в Environment:

- BOT_TOKEN — токен бота из BotFather. Вводи его только в Render, не публикуй в GitHub и не отправляй в чат.
- APP_URL — https://spacesv.pages.dev
- WEBHOOK_SECRET — длинная случайная строка. Используй ту же строку при регистрации webhook.

## Подключение Telegram webhook

После успешного Deploy открой в браузере адрес, подставив значения:

https://api.telegram.org/botТВОЙ_BOT_TOKEN/setWebhook?url=https://ТВОЙ-СЕРВИС.onrender.com/telegram-webhook&secret_token=ТВОЙ_WEBHOOK_SECRET

Токен и секрет не публикуй. Не вставляй их в GitHub.

Проверка сервиса: https://ТВОЙ-СЕРВИС.onrender.com/health
Ожидаемый ответ: SpaceSV Telegram bot is running.

## Команды бота

/start — запуск
/fact — случайный астрономический факт
/language — выбор языка
/help — помощь

Примечание: пользовательский выбор языка хранится в памяти работающего процесса. После перезапуска бот снова использует язык Telegram, пока язык не выбран повторно.
