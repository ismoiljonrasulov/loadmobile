const db = require('../db');
const K = require('../keyboards');
const M = require('../messages');

module.exports = (bot) => {
  bot.start(async (ctx) => {
    const tgId = ctx.from.id;

    if (String(tgId) === String(process.env.DISPATCHER_TELEGRAM_ID)) {
      const existing = await db.getUserByTelegramId(tgId);
      if (!existing) {
        await db.createUser({
          telegram_id: tgId,
          role: 'dispatcher',
          full_name: ctx.from.first_name || 'Dispatcher',
          phone: '-',
        });
      }
      return ctx.reply(M.MENU_DISPATCHER, K.dispatcherMenu());
    }

    const user = await db.getUserByTelegramId(tgId);
    if (user) {
      if (user.role === 'shipper') return ctx.reply(M.MENU_SHIPPER, K.shipperMenu());
      if (user.role === 'driver') {
        const driver = await db.getDriver(user.id);
        return ctx.reply(M.MENU_DRIVER, K.driverMenu(driver?.is_online));
      }
      if (user.role === 'dispatcher') return ctx.reply(M.MENU_DISPATCHER, K.dispatcherMenu());
    }

    await ctx.reply(M.WELCOME, K.roleSelect());
  });

  bot.action('role:shipper', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.editMessageReplyMarkup(undefined).catch(() => {});
    await ctx.scene.enter('register_shipper');
  });

  bot.action('role:driver', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.editMessageReplyMarkup(undefined).catch(() => {});
    await ctx.scene.enter('register_driver');
  });
};
