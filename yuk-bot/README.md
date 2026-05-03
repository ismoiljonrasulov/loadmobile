# 🚚 YUK BOT — TELEGRAM LOGISTIKA BOTI

Yuk beruvchi (shipper), haydovchi (driver) va dispetcher (admin) ni bog'laydigan oddiy Telegram bot.

---

## 📋 LOYIHADA NIMA BOR?

```
yuk-bot/
├── src/                    ← Asosiy kod
│   ├── index.js           ← Server kirish nuqtasi
│   ├── bot.js             ← Bot sozlamalari
│   ├── db.js              ← Supabase bilan ishlash
│   ├── messages.js        ← O'zbekcha matnlar
│   ├── keyboards.js       ← Tugmalar
│   ├── handlers/          ← Buyruqlar (/start va h.k.)
│   └── scenes/            ← Bosqichli formalar (ro'yxat, yuk yaratish)
├── sql/
│   └── schema.sql         ← Supabase'ga yuklaydigan SQL
├── package.json           ← Kutubxonalar ro'yxati
├── .env.example           ← Maxfiy o'zgaruvchilar namunasi
├── .gitignore
└── README.md              ← Shu fayl
```

---

## 🚀 ISHGA TUSHIRISH — 5 BOSQICH

### 1️⃣ TELEGRAM BOT YARATISH

1. Telegram'da [@BotFather](https://t.me/BotFather) ga kiring
2. `/newbot` yuboring
3. Bot nomi kiriting: `Yuk Logistika Bot`
4. Username kiriting: `yuk_logistika_bot` (oxiri "bot" bo'lishi shart, va band bo'lmasligi)
5. **TOKEN** olasiz, masalan: `7654321:AAH...xyz`
6. Tokenni saqlab qo'ying — kerak bo'ladi

### 2️⃣ TELEGRAM ID'NGIZNI BILISH

1. [@userinfobot](https://t.me/userinfobot) ga `/start` yuboring
2. ID raqamingizni nusxalang, masalan: `123456789`
3. Bu raqam — siz dispetcher (admin) bo'lishingiz uchun kerak

### 3️⃣ SUPABASE LOYIHASINI OCHISH

1. [supabase.com](https://supabase.com) ga kiring → **Start your project**
2. GitHub yoki email orqali ro'yxatdan o'ting
3. **New project** bosing:
   - **Name:** `yuk-bot`
   - **Database password:** kuchli parol o'ylab toping va saqlang
   - **Region:** Frankfurt (eng yaqin)
4. 2-3 daqiqa kuting (loyiha tayyorlanadi)
5. Chap menyudan **SQL Editor** ni oching
6. **+ New query** bosing
7. `sql/schema.sql` faylini oching, ichidagi kodni TO'LIQ nusxalang
8. Supabase oynasiga yopishtiring va **RUN** bosing
9. "Success. No rows returned" xabari chiqsa — tayyor!
10. Endi **Settings → API** ga kiring:
    - **Project URL** ni nusxalang (`https://xxxx.supabase.co`)
    - **service_role** kalitini nusxalang (⚠️ "anon" emas, "service_role"!)

### 4️⃣ RENDER.COM'DA DEPLOY

1. Loyihani **GitHub'ga yuklang** (yoki [bu yo'riqnoma](https://docs.github.com/uz) orqali)
2. [render.com](https://render.com) ga kiring → GitHub orqali ro'yxatdan o'ting
3. **New +** → **Web Service** bosing
4. GitHub'dagi loyihani tanlang
5. Sozlamalar:
   - **Name:** `yuk-bot`
   - **Region:** Frankfurt
   - **Branch:** `main`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
6. **Environment Variables** bo'limida quyidagilarni qo'shing:

| Key | Value |
|-----|-------|
| `BOT_TOKEN` | BotFather'dan olingan token |
| `BOT_WEBHOOK_DOMAIN` | Render bergan domen, masalan: `https://yuk-bot.onrender.com` |
| `BOT_WEBHOOK_PATH` | `/telegram-webhook` |
| `BOT_WEBHOOK_SECRET` | tasodifiy 32+ belgili satr (masalan: `mySuperSecret123_xyz_abc456_random_string`) |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_KEY` | Supabase service_role kaliti |
| `DISPATCHER_TELEGRAM_ID` | Sizning Telegram ID raqamingiz |
| `NODE_ENV` | `production` |

7. **Create Web Service** bosing
8. Bir necha daqiqa kuting — deploy boshlanadi
9. **Logs** bo'limida `✅ Webhook o'rnatildi` xabarini ko'rsangiz — TAYYOR!

⚠️ **MUHIM:** `BOT_WEBHOOK_DOMAIN` qiymatini deploy bo'lgandan keyin Render bergan domenga moslashtirib qo'ying va **Manual Deploy** bosing.

### 5️⃣ BOTNI SINOVDAN O'TKAZISH

1. Telegram'da botingizni qidiring (BotFather bergan username bilan)
2. `/start` yuboring
3. Agar siz dispetcher bo'lsangiz — admin menyusi chiqadi ✅
4. Boshqa do'stingizdan ham `/start` yuborishini so'rang — u "Yuk beruvchi" yoki "Haydovchi" tanlay oladi

---

## 🧪 LOKAL (KOMPYUTERINGIZDA) ISHGA TUSHIRISH

Agar Render'siz, kompyuteringizda sinab ko'rmoqchi bo'lsangiz:

```bash
# 1. Node.js 20+ o'rnating: https://nodejs.org
# 2. Loyiha papkasiga kiring:
cd yuk-bot

# 3. Kutubxonalarni o'rnating:
npm install

# 4. .env faylini yarating:
cp .env.example .env
# .env'ni ochib, kerakli qiymatlarni yozing

# 5. Lokal bot ishlashi uchun ngrok kerak:
# https://ngrok.com dan yuklab oling
ngrok http 3000
# Olingan https URL'ni .env'ga BOT_WEBHOOK_DOMAIN qilib qo'ying

# 6. Botni ishga tushiring:
npm start
```

---

## 🐛 MUAMMOLAR VA YECHIMLAR

### Bot javob bermayapti
- Render **Logs** bo'limini tekshiring
- `BOT_TOKEN` to'g'ri kiritilganini tekshiring
- `BOT_WEBHOOK_DOMAIN` Render bergan domenga to'g'ri kelishini tekshiring

### "Webhook o'rnatildi" yozmayapti
- `BOT_WEBHOOK_DOMAIN` boshida `https://` bo'lishi kerak
- Oxirida `/` bo'lmasligi kerak

### Database xatolik beryapti
- Supabase'da SQL kod muvaffaqiyatli ishlaganini tekshiring
- `SUPABASE_SERVICE_KEY` "anon" emas, "service_role" ekanini tekshiring

### Render bot 15 daqiqadan keyin "uxlab" qoladi
- Free plan'ning kamchiligi
- Yechim: [UptimeRobot](https://uptimerobot.com) ochib, har 5 daqiqada `https://yuk-bot.onrender.com/health` ga ping qiling
- Yoki pulli plan'ga o'ting ($7/oy)

---

## 📞 BOT FUNKSIYALARI

### 📦 Yuk beruvchi (Shipper)
- Ro'yxatdan o'tish (ism, telefon)
- Yuk joylash (qayerdan, qayerga, og'irlik, narx)
- Buyurtmalarini ko'rish

### 🚚 Haydovchi (Driver)
- Ro'yxatdan o'tish (ism, telefon, mashina turi)
- Onlayn/oflayn rejim
- Mavjud yuklarni ko'rish
- Yukni qabul qilish yoki rad etish
- O'z yuklarini ko'rish

### 🧑‍💼 Dispetcher (Admin)
- Barcha yuklarni ko'rish
- Onlayn haydovchilar ro'yxati
- Yukni qo'lda haydovchiga biriktirish

---

## 🔒 XAVFSIZLIK

- `BOT_TOKEN` va `SUPABASE_SERVICE_KEY` ni HEC KIMGA bermang
- `.env` faylini GitHub'ga yuklamang (`.gitignore` da)
- `BOT_WEBHOOK_SECRET` — tasodifiy uzun satr, Telegram'dan kelgan so'rovlarni tekshirish uchun

---

## ✅ TAYYOR!

Hammasi ishlasa — tabriklaymiz! Endi Telegram'da yuk logistika MVP ingiz bor.

Savollar bo'lsa, kod ichidagi commentlarni o'qing yoki Render Logs ni tekshiring.
