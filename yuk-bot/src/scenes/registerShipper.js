const { Scenes } = require('telegraf');
const db = require('../db');
const K = require('../keyboards');
const M = require('../messages');

const scene = new Scenes.WizardScene(
  'register_shipper',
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

    try {
      await db.createUser({
        telegram_id: ctx.from.id,
        role: 'shipper',
        full_name: ctx.wizard.state.full_name,
        phone: phone.slice(0, 20),
      });
      await ctx.reply(M.REGISTERED_SHIPPER, K.removeKeyboard());
      await ctx.reply(M.MENU_SHIPPER, K.shipperMenu());
    } catch (e) {
      console.error(e);
      await ctx.reply(M.ERROR);
    }
    return ctx.scene.leave();
  }
);

module.exports = scene;
