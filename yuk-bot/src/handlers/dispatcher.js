const db = require('../db');
const K = require('../keyboards');
const M = require('../messages');

function isDispatcher(ctx) {
  return String(ctx.from.id) === String(process.env.DISPATCHER_TELEGRAM_ID);
}

module.exports = (bot) => {
  bot.action('disp:all_loads', async (ctx) => {
    await ctx.answerCbQuery();
    if (!isDispatcher(ctx)) return ctx.reply(M.NOT_DISPATCHER);

    const loads = await db.getAllLoads();
    if (!loads.length) return ctx.reply(M.NO_LOADS, K.dispatcherMenu());

    await ctx.reply(M.DISPATCHER_LOADS);
    for (const load of loads) {
      let text =
        `📦 #${load.id} — ${formatStatus(load.status)}\n` +
        `📍 ${load.from_city} → ${load.to_city}\n` +
        `⚖️ ${load.weight_kg} kg | 💰 ${Number(load.price).toLocaleString('uz-UZ')} so'm\n` +
        `👤 ${load.shipper?.full_name || '-'} (${load.shipper?.phone || '-'})`;

      if (load.driver) {
        text += `\n🚚 ${load.driver.full_name} (${load.driver.phone})`;
      }

      if (load.status === 'pending') {
        const drivers = await db.getOnlineDrivers();
        if (drivers.length) {
          await ctx.reply(text + '\n\n👇 Haydovchini tanlang:', K.dispatcherAssign(load.id, drivers));
          continue;
        }
      }
      await ctx.reply(text);
    }
  });

  bot.action('disp:online_drivers', async (ctx) => {
    await ctx.answerCbQuery();
    if (!isDispatcher(ctx)) return ctx.reply(M.NOT_DISPATCHER);

    const drivers = await db.getOnlineDrivers();
    if (!drivers.length) return ctx.reply('🚫 Onlayn haydovchilar yo\'q.', K.dispatcherMenu());

    let text = '🟢 Onlayn haydovchilar:\n\n';
    drivers.forEach((d, i) => {
      text += `${i + 1}. ${d.users.full_name} — ${d.vehicle_type} — ${d.users.phone}\n`;
    });
    await ctx.reply(text, K.dispatcherMenu());
  });

  bot.action(/^disp:assign:(\d+):(\d+)$/, async (ctx) => {
    const loadId = parseInt(ctx.match[1], 10);
    const driverId = parseInt(ctx.match[2], 10);
    await ctx.answerCbQuery();
    if (!isDispatcher(ctx)) return ctx.reply(M.NOT_DISPATCHER);

    const assigned = await db.assignLoad(loadId, driverId);
    if (!assigned) {
      await ctx.editMessageReplyMarkup(undefined).catch(() => {});
      return ctx.reply(M.LOAD_TAKEN);
    }

    await ctx.editMessageReplyMarkup(undefined).catch(() => {});
    await ctx.reply(`✅ Yuk #${loadId} haydovchiga biriktirildi.`);

    const load = await db.getLoadById(loadId);

    const { data: driverUser } = await db.supabase
      .from('users')
      .select('telegram_id, full_name, phone')
      .eq('id', driverId)
      .single();

    if (driverUser?.telegram_id) {
      try {
        await ctx.telegram.sendMessage(
          driverUser.telegram_id,
          `📦 Sizga yangi yuk biriktirildi!\n\n` +
            `📍 ${load.from_city} → ${load.to_city}\n` +
            `⚖️ ${load.weight_kg} kg\n` +
            `💰 ${Number(load.price).toLocaleString('uz-UZ')} so'm\n` +
            `👤 ${load.shipper.full_name} — ${load.shipper.phone}`
        );
      } catch (e) {
        console.warn('Driver notify failed:', e.message);
      }
    }

    if (load.shipper.telegram_id) {
      try {
        await ctx.telegram.sendMessage(
          load.shipper.telegram_id,
          `✅ Yukingiz #${loadId} haydovchiga biriktirildi!\n\n` +
            `🚚 ${driverUser.full_name} — ${driverUser.phone}`
        );
      } catch (e) {
        console.warn('Shipper notify failed:', e.message);
      }
    }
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
