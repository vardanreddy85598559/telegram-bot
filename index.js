const TelegramBot = require('node-telegram-bot-api');
const express = require('express');

const app = express();
app.use(express.json());

const token = process.env.BOT_TOKEN;
const adminId = process.env.ADMIN_ID;

const bot = new TelegramBot(token);

// Store mapping
let userMap = {};

// Webhook route
app.post('/bot', (req, res) => {
    bot.processUpdate(req.body);
    res.sendStatus(200);
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log("Server running...");
});

// Handle messages
bot.on('message', (msg) => {
    const chatId = msg.chat.id;

    // Admin replying
    if (chatId == adminId && msg.reply_to_message) {
        const originalMsgId = msg.reply_to_message.message_id;
        const userId = userMap[originalMsgId];

        if (userId) {
            bot.sendMessage(userId, msg.text);
        }
        return;
    }

    // User message → forward to admin
    if (chatId != adminId) {
        bot.forwardMessage(adminId, chatId, msg.message_id)
            .then((forwardedMsg) => {
                userMap[forwardedMsg.message_id] = chatId;
            });
    }
});