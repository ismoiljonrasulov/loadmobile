-- =============================================================
-- YUK BOT — DATABASE SCHEMA
-- Bu kodni Supabase SQL Editor'ga ko'chirib, Run bosing
-- =============================================================

-- Foydalanuvchi rollari
CREATE TYPE user_role AS ENUM ('shipper', 'driver', 'dispatcher');

-- Yuk holati
CREATE TYPE load_status AS ENUM ('pending', 'assigned', 'delivered', 'cancelled');

-- =============================================================
-- USERS — barcha foydalanuvchilar
-- =============================================================
CREATE TABLE users (
  id           BIGSERIAL PRIMARY KEY,
  telegram_id  BIGINT UNIQUE NOT NULL,
  role         user_role NOT NULL,
  full_name    VARCHAR(150) NOT NULL,
  phone        VARCHAR(20) NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_tg ON users(telegram_id);
CREATE INDEX idx_users_role ON users(role);

-- =============================================================
-- DRIVERS — haydovchi qo'shimcha ma'lumotlari
-- =============================================================
CREATE TABLE drivers (
  user_id      BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  vehicle_type VARCHAR(50) NOT NULL,
  is_online    BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_drivers_online ON drivers(is_online) WHERE is_online = TRUE;

-- =============================================================
-- LOADS — yuklar
-- =============================================================
CREATE TABLE loads (
  id            BIGSERIAL PRIMARY KEY,
  shipper_id    BIGINT NOT NULL REFERENCES users(id),
  driver_id     BIGINT REFERENCES users(id),
  from_city     VARCHAR(100) NOT NULL,
  to_city       VARCHAR(100) NOT NULL,
  weight_kg     INT NOT NULL,
  price         NUMERIC(12,2) NOT NULL,
  status        load_status NOT NULL DEFAULT 'pending',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  assigned_at   TIMESTAMPTZ,
  delivered_at  TIMESTAMPTZ
);

CREATE INDEX idx_loads_status ON loads(status);
CREATE INDEX idx_loads_shipper ON loads(shipper_id);
CREATE INDEX idx_loads_driver ON loads(driver_id);

-- =============================================================
-- ORDERS — qabul qilish/rad etish tarixi
-- =============================================================
CREATE TABLE orders (
  id          BIGSERIAL PRIMARY KEY,
  load_id     BIGINT NOT NULL REFERENCES loads(id) ON DELETE CASCADE,
  driver_id   BIGINT NOT NULL REFERENCES users(id),
  action      VARCHAR(20) NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_load ON orders(load_id);
CREATE INDEX idx_orders_driver ON orders(driver_id);
