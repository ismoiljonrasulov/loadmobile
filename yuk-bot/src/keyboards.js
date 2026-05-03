const { Markup } = require('telegraf');

const roleSelect = () =>
  Markup.inlineKeyboard([
    [Markup.button.callback('📦 Yuk beruvchi', 'role:shipper')],
    [Markup.button.callback('🚚 Haydovchi', 'role:driver')],
  ]);

const phoneRequest = () =>
  Markup.keyboard([Markup.button.contactRequest('📞 Telefon raqamni ulashish')])
    .oneTime()
    .resize();

const removeKeyboard = () => Markup.removeKeyboard();

const vehicleTypes = () =>
  Markup.inlineKeyboard([
    [Markup.button.callback('🚐 Isuzu', 'veh:Isuzu')],
    [Markup.button.callback('🛻 Tent', 'veh:Tent')],
    [Markup.button.callback('❄️ Refrigerator', 'veh:Refrigerator')],
    [Markup.button.callback('🚛 Fura', 'veh:Fura')],
  ]);

const shipperMenu = () =>
  Markup.inlineKeyboard([
    [Markup.button.callback('📦 Yuk joylash', 'menu:create_load')],
    [Markup.button.callback('📊 Mening buyurtmalarim', 'menu:my_orders')],
  ]);

const driverMenu = (isOnline) =>
  Markup.inlineKeyboard([
    [
      isOnline
        ? Markup.button.callback('🔴 Oflayn bo\'lish', 'driver:offline')
        : Markup.button.callback('🟢 Onlayn bo\'lish', 'driver:online'),
    ],
    [Markup.button.callback('🚚 Mavjud yuklar', 'driver:loads')],
    [Markup.button.callback('📊 Mening yuklarim', 'driver:my_loads')],
  ]);

const dispatcherMenu = () =>
  Markup.inlineKeyboard([
    [Markup.button.callback('📋 Barcha yuklar', 'disp:all_loads')],
    [Markup.button.callback('🚚 Onlayn haydovchilar', 'disp:online_drivers')],
  ]);

const loadActions = (loadId) =>
  Markup.inlineKeyboard([
    [
      Markup.button.callback('✅ Qabul qilish', `load:accept:${loadId}`),
      Markup.button.callback('❌ Rad etish', `load:reject:${loadId}`),
    ],
  ]);

const dispatcherAssign = (loadId, drivers) => {
  const buttons = drivers.slice(0, 8).map((d) => [
    Markup.button.callback(
      `${d.users.full_name} (${d.vehicle_type})`,
      `disp:assign:${loadId}:${d.user_id}`
    ),
  ]);
  return Markup.inlineKeyboard(buttons);
};

const cancelOnly = () =>
  Markup.inlineKeyboard([[Markup.button.callback('❌ Bekor qilish', 'cancel')]]);

module.exports = {
  roleSelect,
  phoneRequest,
  removeKeyboard,
  vehicleTypes,
  shipperMenu,
  driverMenu,
  dispatcherMenu,
  loadActions,
  dispatcherAssign,
  cancelOnly,
};
