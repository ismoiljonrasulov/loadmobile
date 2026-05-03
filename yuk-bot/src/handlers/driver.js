const db = require('../db');
const K = require('../keyboards');
const M = require('../messages');

module.exports = (bot) => {
  bot.action('driver:online', async (ctx) => {
    await ctx.answerCbQuery();
    const user = await db.getUserByTelegramId(ctx.from.id);
    if (!user || user.role !== 'driver') return ctx.reply(M.ERROR);
    await db.setDriverOnline(user.id, true);
    await ctx.reply(M.YOU_ARE_ONLINE, K.driverMenu(true));
  });

  bot.action('driver:offline', async (ctx) => {
    await ctx.answerCbQuery();
    const user = await db.getUserByTelegramId(ctx.from.id);
    if (!user || user.role !== 'driver') return ctx.reply(M.ERROR);
    await db.setDriverOnline(user.id, false);
    await ctx.reply(M.YOU_ARE_OFFLINE, K.driverMenu(false));
  });

  bot.action('driver:loads', async (ctx) => {
    await ctx.answerCbQuery();
    const user = await db.getUserByTelegramId(ctx.from.id);
    if (!user || user.role !== 'driver') return ctx.reply(M.ERROR);

    const driver = await db.getDriver(user.id);
    if (!driver?.is_online) return ctx.reply(M.YOU_ARE_OFFLINE_WARN, K.driverMenu(false));

    const loads = await db.getPendingLoads();
    if (!loads.length) return ctx.reply(M.NO_LOADS, K.driverMenu(true));

    for (const load of loads) {
      const text =
        `📦 Yuk #${load.id}\n` +
        `📍 ${load.from_city} → ${load.to_city}\n` +
        `⚖️ ${load.weight_kg} kg\n` +
        `💰 ${Number(load.price).toLocaleString('uz-UZ')} so'm`;
      await ctx.reply(text, K.loadActions(load.id));
    }
  });

  bot.action('driver:my_loads', async (ctx) => {
    await ctx.answerCbQuery();
    const user = await db.getUserByTelegramId(ctx.from.id);
    if (!user || user.role !== 'driver') return ctx.reply(M.ERROR);

    const loads = await db.getLoadsByDriver(user.id);
    if (!loads.length) return ctx.reply(M.NO_ORDERS);

    for (const load of loads) {
      let text =
        `📦 #${load.id} — ${formatStatus(load.status)}\n` +
        `📍 ${load.from_city} → ${load.to_city}\n` +
        `⚖️ ${load.weight_kg} kg\n` +
        `💰 ${Number(load.price).toLocaleString('uz-UZ')} so'm`;
      if (load.shipper) {
        text += `\n👤 Yuk beruvchi: ${load.shipper.full_name} — ${load.shipper.phone}`;
      }
      await ctx.reply(text);
    }
  });

  bot.action(/^load:accept:(\d+)$/, async (ctx) => {
    const loadId = parseInt(ctx.match[1], 10);
    await ctx.answerCbQuery();

    const user = await db.getUserByTelegramId(ctx.from.id);
    if (!user || user.role !== 'driver') return ctx.reply(M.ERROR);

    const driver = await db.getDriver(user.id);
    if (!driver?.is_online) return ctx.reply(M.YOU_ARE_OFFLINE_WARN);

    const assigned = await db.assignLoad(loadId, user.id);
    if (!assigned) {
      await ctx.editMessageReplyMarkup(undefined).catch(() => {});
      return ctx.reply(M.LOAD_TAKEN);
    }

    await db.logOrder({ load_id: loadId, driver_id: user.id, action: 'accepted' });
    await ctx.editMessageReplyMarkup(undefined).catch(() => {});

    const load = await db.getLoadById(loadId);
    let txt = M.LOAD_ACCEPTED;
    if (load?.shipper) {
      txt += `\n\n👤 Yuk beruvchi: ${load.shipper.full_name}\n📞 ${load.shipper.phone}`;
    }
    await ctx.reply(txt);

    if (load?.shipper?.telegram_id) {
      try {
        await ctx.telegram.sendMessage(
          load.shipper.telegram_id,
          `✅ Yukingiz #${loadId} qabul qilindi!\n\n` +
            `🚚 Haydovchi: ${user.full_name}\n` +
            `📞 ${user.phone}\n` +
            `🚛 Mashina: ${driver.vehicle_type}`
        );
      } catch (e) {
        console.warn('Shipper notify failed:', e.message);
      }
    }
  });

  bot.action(/^load:reject:(\d+)$/, async (ctx) => {
    const loadId = parseInt(ctx.match[1], 10);
    await ctx.answerCbQuery();
    const user = await db.getUserByTelegramId(ctx.from.id);
    if (user) {
      await db.logOrder({ load_id: loadId, driver_id: user.id, action: 'rejected' });
    }
    await ctx.editMessageReplyMarkup(undefined).catch(() => {});
    await ctx.reply(M.LOAD_REJECTED);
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
