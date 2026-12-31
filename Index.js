const makeWASocket, { DisconnectReason, useMultiFileAuthState, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const qrcode = require('qrcode-terminal');
const express = require('express');
const app = express();

// Simple website server
app.get('/', (req, res) => {
    res.send('<h1>My Custom Bot is Online!</h1><p>Built by Me.</p>');
});
app.listen(3000, () => console.log('Website running on port 3000'));

async function connectToWhatsApp() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
        version,
        auth: state,
        printQRInTerminal: true
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            console.log('Connection lost, reconnecting...');
            connectToWhatsApp();
        } else if (connection === 'open') {
            console.log('Bot is Connected! 🟢');
            sock.sendMessage(sock.user.id, { text: 'Bot is online!' });
        }
    });

    sock.ev.on('messages.upsert', async (m) => {
        const msg = m.messages[0];
        if (!msg.key.fromMe && m.type === 'conversation') {
            const userMessage = msg.message.conversation;
            if (userMessage === 'ping') {
                await sock.sendMessage(m.key.remoteJid, { text: 'pong!' });
            }
        }
    });
}

connectToWhatsApp();
