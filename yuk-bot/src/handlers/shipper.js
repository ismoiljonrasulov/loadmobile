const db = require('../db');
const K = require('../keyboards');
const M = require('../messages');

module.exports = (bot) => {
  bot.action('menu:create_load', async (ctx) => {
    await ctx.answerCbQuery();
    const user = await db.getUserByTelegramId(ctx.from.id);
    if (!user || user.role !== 'shipper') return ctx.reply(M.ERROR);
    await ctx.scene.enter('create_load');
  });

  bot.action('menu:my_orders', async (ctx) => {
    await ctx.answerCbQuery();
    const user = await db.getUserByTelegramId(ctx.from.id);
    if (!user || user.role !== 'shipper') return ctx.reply(M.ERROR);

    const loads = await db.getLoadsByShipper(user.id);
    if (!loads.length) return ctx.reply(M.NO_ORDERS, K.shipperMenu());

    for (const load of loads) {
      const status = formatStatus(load.status);
      let text =
        `📦 #${load.id} — ${status}\n` +
        `📍 ${load.from_city} → ${load.to_city}\n` +
        `⚖️ ${load.weight_kg} kg\n` +
        `💰 ${Number(load.price).toLocaleString('uz-UZ')} so'm`;
      if (load.driver) {
        text += `\n🚚 Haydovchi: ${load.driver.full_name} — ${load.driver.phone}`;
      }
      await ctx.reply(text);
    }
    await ctx.reply(M.MENU_SHIPPER, K.shipperMenu());
  });
};

function formatStatus(s) {
  return {
    pending: '⏳ Kutilmoqda',
    assigned: '✅ Biriktirilgan',
    delivered: '📦 Yetkazildi',
    cancelled: '❌ Bekor',
  }[s] || s;
}
