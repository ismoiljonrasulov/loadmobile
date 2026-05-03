require('dotenv').config();
const express = require('express');
const bot = require('./bot');

const PORT = process.env.PORT || 3000;
const WEBHOOK_PATH = process.env.BOT_WEBHOOK_PATH || '/telegram-webhook';
const WEBHOOK_DOMAIN = process.env.BOT_WEBHOOK_DOMAIN;
const WEBHOOK_SECRET = process.env.BOT_WEBHOOK_SECRET;

async function main() {
  const app = express();
  app.use(express.json());

  app.get('/', (_req, res) => res.send('Yuk Bot ishlayapti ✅'));
  app.get('/health', (_req, res) => res.json({ ok: true }));

  app.use(bot.webhookCallback(WEBHOOK_PATH, { secretToken: WEBHOOK_SECRET }));

  if (WEBHOOK_DOMAIN) {
    const webhookUrl = `${WEBHOOK_DOMAIN}${WEBHOOK_PATH}`;
    await bot.telegram.setWebhook(webhookUrl, {
      secret_token: WEBHOOK_SECRET,
      drop_pending_updates: true,
    });
    console.log(`✅ Webhook o'rnatildi: ${webhookUrl}`);
  } else {
    console.warn('⚠️ BOT_WEBHOOK_DOMAIN topilmadi — webhook o\'rnatilmadi');
  }

  app.listen(PORT, () => {
    console.log(`🚀 Server ${PORT}-portda ishlayapti`);
  });

  process.once('SIGINT', () => bot.stop('SIGINT'));
  process.once('SIGTERM', () => bot.stop('SIGTERM'));
}

main().catch((err) => {
  console.error('❌ Ishga tushirishda xato:', err);
  process.exit(1);
});
