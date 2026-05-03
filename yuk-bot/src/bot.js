const { Telegraf, session, Scenes } = require('telegraf');
const registerShipper = require('./scenes/registerShipper');
const registerDriver = require('./scenes/registerDriver');
const createLoad = require('./scenes/createLoad');
const startHandler = require('./handlers/start');
const shipperHandler = require('./handlers/shipper');
const driverHandler = require('./handlers/driver');
const dispatcherHandler = require('./handlers/dispatcher');
const M = require('./messages');

const bot = new Telegraf(process.env.BOT_TOKEN);

const stage = new Scenes.Stage([registerShipper, registerDriver, createLoad]);
bot.use(session());
bot.use(stage.middleware());

bot.catch((err, ctx) => {
  console.error(`[BOT ERROR] ${ctx.updateType}:`, err);
  ctx.reply(M.ERROR).catch(() => {});
});

startHandler(bot);
shipperHandler(bot);
driverHandler(bot);
dispatcherHandler(bot);

bot.action('cancel', async (ctx) => {
  if (ctx.scene?.current) await ctx.scene.leave();
  await ctx.answerCbQuery();
  await ctx.reply(M.CANCELLED);
});

module.exports = bot;
