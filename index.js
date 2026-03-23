const axios = require('axios');
const express = require('express');
const cron = require('node-cron');
const Parser = require('rss-parser');

const app = express();
const parser = new Parser();

// ==========================================
// 1. TUS DATOS EXACTOS
// ==========================================
// El Token de tu bot nuevo
const TELEGRAM_TOKEN = "8570782977:AAEfNdU3QH_vYE2zP2-LZE59eqFgEeCBU_w"; 

// Tu canal de YouTube
const YOUTUBE_CHANNEL_ID = "UCiqlGbCvNkgTPym70cn9qSA";

// Tus 5 grupos/canales de Telegram
const CHAT_IDS = [
    "-1002454294930", // Canal
    "-1002410734758", // Grupo 1
    "-1002929619321", // Grupo 2
    "-1002191069490", // Grupo 3
    "-1002551123288"  // Grupo 4
]; 

// ==========================================
// 2. LA FUNCIÓN REPETITIVA
// ==========================================
async function publicarVideosRepetitivos() {
    console.log("🔍 Buscando tus 3 últimos videos de YouTube...");
    try {
        const feed = await parser.parseURL(`https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`);
        
        // Agarramos los primeros 3 (los más recientes)
        const ultimos3Videos = feed.items.slice(0, 3);

        for (const video of ultimos3Videos) {
            const mensaje = `🚨 <b>¡RECUERDA VER ESTE VIDEO!</b> 🚨\n\n🎬 <b>${video.title}</b>\n\nMíralo aquí 👇\n${video.link}`;
            
            // Se lo enviamos a cada uno de tus 5 chats
            for (const chatId of CHAT_IDS) {
                try {
                    await axios.post(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
                        chat_id: chatId,
                        text: mensaje,
                        parse_mode: "HTML"
                    });
                } catch (err) {
                    console.error(`❌ Error enviando al chat ${chatId}:`, err.message);
                }
            }
        }
        console.log("✅ Videos publicados con éxito en todos los grupos.");
    } catch (error) {
        console.error("❌ Error de YouTube:", error.message);
    }
}

// ==========================================
// 3. EL RELOJ: CADA 24 HORAS
// ==========================================
// Esto publicará los videos automáticamente todos los días a medianoche (hora del servidor)
cron.schedule('0 0 * * *', () => {
    publicarVideosRepetitivos();
});

// Ruta web para mantener el bot despierto en Railway
app.get('/', (req, res) => res.send('Bot de YouTube Repetitivo Online 🚀'));

const PORT = process.env.PORT || 8080;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ Bot YouTube activo en puerto ${PORT}`);
    // Publicar una vez apenas lo enciendas para probar que funciona
    publicarVideosRepetitivos();
});