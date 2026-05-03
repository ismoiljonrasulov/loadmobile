const { Scenes } = require('telegraf');
const db = require('../db');
const K = require('../keyboards');
const M = require('../messages');

const scene = new Scenes.WizardScene(
  'register_driver',
  async (ctx) => {
    await ctx.reply(M.ASK_NAME);
    return ctx.wizard.next();
  },
  async (ctx) => {
    if (!ctx.message?.text) return;
    ctx.wizard.state.full_name = ctx.message.text.trim().slice(0, 150);
    await ctx.reply(M.ASK_PHONE, K.phoneRequest());
    return ctx.wizard.next();
  },
  async (ctx) => {
    let phone = null;
    if (ctx.message?.contact) phone = ctx.message.contact.phone_number;
    else if (ctx.message?.text) phone = ctx.message.text.trim();
    if (!phone) return;
    ctx.wizard.state.phone = phone.slice(0, 20);
    await ctx.reply('👇', K.removeKeyboard());
    await ctx.reply(M.ASK_VEHICLE, K.vehicleTypes());
    return ctx.wizard.next();
  },
  async (ctx) => {
    if (!ctx.callbackQuery?.data?.startsWith('veh:')) return;
    const vehicle_type = ctx.callbackQuery.data.split(':')[1];
    await ctx.answerCbQuery();

    try {
      const user = await db.createUser({
        telegram_id: ctx.from.id,
        role: 'driver',
        full_name: ctx.wizard.state.full_name,
        phone: ctx.wizard.state.phone,
      });
      await db.createDriver({ user_id: user.id, vehicle_type });
      await ctx.reply(M.REGISTERED_DRIVER);
      await ctx.reply(M.MENU_DRIVER, K.driverMenu(false));
    } catch (e) {
      console.error(e);
      await ctx.reply(M.ERROR);
    }
    return ctx.scene.leave();
  }
);

module.exports = scene;
