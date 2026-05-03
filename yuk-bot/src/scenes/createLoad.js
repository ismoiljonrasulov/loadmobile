const { Scenes } = require('telegraf');
const db = require('../db');
const K = require('../keyboards');
const M = require('../messages');

const scene = new Scenes.WizardScene(
  'create_load',
  async (ctx) => {
    await ctx.reply(M.ASK_FROM);
    return ctx.wizard.next();
  },
  async (ctx) => {
    if (!ctx.message?.text) return;
    ctx.wizard.state.from_city = ctx.message.text.trim().slice(0, 100);
    await ctx.reply(M.ASK_TO);
    return ctx.wizard.next();
  },
  async (ctx) => {
    if (!ctx.message?.text) return;
    ctx.wizard.state.to_city = ctx.message.text.trim().slice(0, 100);
    await ctx.reply(M.ASK_WEIGHT);
    return ctx.wizard.next();
  },
  async (ctx) => {
    if (!ctx.message?.text) return;
    const weight = parseInt(ctx.message.text.trim(), 10);
    if (!Number.isFinite(weight) || weight <= 0) {
      await ctx.reply(M.INVALID_NUMBER);
      return;
    }
    ctx.wizard.state.weight_kg = weight;
    await ctx.reply(M.ASK_PRICE);
    return ctx.wizard.next();
  },
  async (ctx) => {
    if (!ctx.message?.text) return;
    const price = parseFloat(ctx.message.text.trim().replace(/\s/g, ''));
    if (!Number.isFinite(price) || price <= 0) {
      await ctx.reply(M.INVALID_NUMBER);
      return;
    }

    try {
      const user = await db.getUserByTelegramId(ctx.from.id);
      const load = await db.createLoad({
        shipper_id: user.id,
        from_city: ctx.wizard.state.from_city,
        to_city: ctx.wizard.state.to_city,
        weight_kg: ctx.wizard.state.weight_kg,
        price,
      });

      await ctx.reply(M.LOAD_CREATED);
      await ctx.reply(M.MENU_SHIPPER, K.shipperMenu());

      await notifyOnlineDrivers(ctx.telegram, load);
    } catch (e) {
      console.error(e);
      await ctx.reply(M.ERROR);
    }
    return ctx.scene.leave();
  }
);

async function notifyOnlineDrivers(telegram, load) {
  try {
    const drivers = await db.getOnlineDrivers();
    const text =
      `${M.NEW_LOAD_NOTIFY}\n\n` +
      `📍 ${load.from_city} → ${load.to_city}\n` +
      `⚖️ ${load.weight_kg} kg\n` +
      `💰 ${Number(load.price).toLocaleString('uz-UZ')} so'm`;

    for (const d of drivers) {
      try {
        await telegram.sendMessage(d.users.telegram_id, text, K.loadActions(load.id));
      } catch (err) {
        console.warn(`Driver ${d.users.telegram_id} ga yuborib bo'lmadi:`, err.message);
      }
    }
  } catch (e) {
    console.error('notifyOnlineDrivers error:', e);
  }
}

module.exports = scene;
