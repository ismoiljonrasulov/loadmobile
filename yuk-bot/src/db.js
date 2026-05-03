const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  { auth: { persistSession: false } }
);

async function getUserByTelegramId(tgId) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('telegram_id', tgId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function createUser({ telegram_id, role, full_name, phone }) {
  const { data, error } = await supabase
    .from('users')
    .insert({ telegram_id, role, full_name, phone })
    .select()
    .single();
  if (error) throw error;
  return data;
}

async function createDriver({ user_id, vehicle_type }) {
  const { error } = await supabase
    .from('drivers')
    .insert({ user_id, vehicle_type, is_online: false });
  if (error) throw error;
}

async function setDriverOnline(user_id, is_online) {
  const { error } = await supabase
    .from('drivers')
    .update({ is_online, updated_at: new Date().toISOString() })
    .eq('user_id', user_id);
  if (error) throw error;
}

async function getDriver(user_id) {
  const { data, error } = await supabase
    .from('drivers')
    .select('*')
    .eq('user_id', user_id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function getOnlineDrivers() {
  const { data, error } = await supabase
    .from('drivers')
    .select('user_id, vehicle_type, users!inner(telegram_id, full_name, phone)')
    .eq('is_online', true);
  if (error) throw error;
  return data;
}

async function createLoad({ shipper_id, from_city, to_city, weight_kg, price }) {
  const { data, error } = await supabase
    .from('loads')
    .insert({ shipper_id, from_city, to_city, weight_kg, price })
    .select()
    .single();
  if (error) throw error;
  return data;
}

async function getPendingLoads(limit = 20) {
  const { data, error } = await supabase
    .from('loads')
    .select('*')
    .eq('status', 'pending')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data;
}

async function getAllLoads(limit = 30) {
  const { data, error } = await supabase
    .from('loads')
    .select('*, shipper:shipper_id(full_name, phone), driver:driver_id(full_name, phone)')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data;
}

async function getLoadsByShipper(shipper_id) {
  const { data, error } = await supabase
    .from('loads')
    .select('*, driver:driver_id(full_name, phone)')
    .eq('shipper_id', shipper_id)
    .order('created_at', { ascending: false })
    .limit(20);
  if (error) throw error;
  return data;
}

async function getLoadsByDriver(driver_id) {
  const { data, error } = await supabase
    .from('loads')
    .select('*, shipper:shipper_id(full_name, phone)')
    .eq('driver_id', driver_id)
    .order('created_at', { ascending: false })
    .limit(20);
  if (error) throw error;
  return data;
}

async function getLoadById(id) {
  const { data, error } = await supabase
    .from('loads')
    .select('*, shipper:shipper_id(telegram_id, full_name, phone)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function assignLoad(load_id, driver_id) {
  const { data, error } = await supabase
    .from('loads')
    .update({
      driver_id,
      status: 'assigned',
      assigned_at: new Date().toISOString(),
    })
    .eq('id', load_id)
    .eq('status', 'pending')
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function logOrder({ load_id, driver_id, action }) {
  const { error } = await supabase
    .from('orders')
    .insert({ load_id, driver_id, action });
  if (error) throw error;
}

module.exports = {
  supabase,
  getUserByTelegramId,
  createUser,
  createDriver,
  setDriverOnline,
  getDriver,
  getOnlineDrivers,
  createLoad,
  getPendingLoads,
  getAllLoads,
  getLoadsByShipper,
  getLoadsByDriver,
  getLoadById,
  assignLoad,
  logOrder,
};
