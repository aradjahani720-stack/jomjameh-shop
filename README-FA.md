# 🛒 فروشگاه کفش - سیستم احراز هویت و خرید

فروشگاه اینترنتی کفش با سیستم احراز هویت مبتنی بر **کد یکبارمصرف (OTP)** و **مدیریت سفارش‌ها**.

---

## 📋 ویژگی‌های اصلی

✅ **احراز هویت OTP**
- ثبت‌نام و ورود از طریق پیامک
- کد تایید 6 رقمی
- منقضی شدن خودکار کد (۲ دقیقه)
- صدور توکن JWT برای درخواست‌های محافظت‌شده

✅ **مجوز و دسترسی**
- صفحه فروشگاه فقط برای کاربران احراز‌هویت‌شده
- محافظت تمام درخواست‌های سفارش با توکن JWT
- بررسی مالکیت سفارش (کاربر فقط سفارش‌های خود را ببیند)

✅ **سیستم سفارش**
- انتخاب محصول و سایز
- سبد خریدی موقت
- ایجاد سفارش با شماره ردیابی منحصربه‌فرد
- تاریخچه سفارش‌های کاربر

✅ **رابط کاربری فارسی**
- نمایش راست‌به‌چپ (RTL)
- تمام متن‌ها به فارسی
- طراحی نمایی برای همه دستگاه‌ها

---

## 🏗️ معماری سیستم

```
frontend/                      backend/
├── index.html                ├── app.js
├── shop.html                 ├── server.js
├── css/                       ├── controllers/
│   ├── tokens.css            │   ├── authController.js
│   ├── base.css              │   └── shopController.js
│   ├── layout.css            ├── services/
│   ├── components.css        │   ├── authService.js
│   └── shop.css              │   ├── otpService.js
└── js/                        │   ├── tokenService.js
    ├── main.js               │   └── orderService.js
    ├── config.js             ├── repositories/
    ├── shop.js               │   ├── userRepository.js
    ├── flow/                 │   └── orderRepository.js
    │   └── registrationFlow.js│  ├── middleware/
    ├── services/             │   ├── authMiddleware.js
    │   └── api.js            │   ├── errorHandler.js
    ├── ui/                   │   └── rateLimiters.js
    │   ├── toast.js          ├── routes/
    │   ├── loading.js        │   ├── authRoutes.js
    │   ├── otpInput.js       │   └── shopRoutes.js
    │   └── countdown.js      └── config/
    └── utils/                    └── env.js
        ├── text.js
        └── validators.js
```

---

## 🚀 نحوه استفاده

### 1️⃣ نصب و راه‌اندازی

```bash
# کلون یا دانلود پروژه
unzip shoe-store-app.zip
cd shoe-store-clean

# نصب وابستگی‌ها
npm install

# شروع سرور
npm start
```

سرور در `http://localhost:3000` فعال می‌شود.

---

### 2️⃣ جریان استفاده

#### **الف) ثبت‌نام و ورود**

```
1. به صفحه اصلی بروید: http://localhost:3000
2. نام و نام‌خانوادگی و شماره تلفن وارد کنید
3. بر روی "دریافت کد تایید" کلیک کنید
   → کد ۶ رقمی ارسال می‌شود
   → (در حالت توسعه: کد در کنسول سرور نمایش داده می‌شود)
4. کد را وارد کرده و "تایید و ثبت‌نام" را کلیک کنید
5. شما به طور خودکار به صفحه فروشگاه هدایت می‌شوید
```

#### **ب) خریداری و سفارش**

```
1. روی تصویر محصول کلیک کنید تا جزئیات ببینید
2. سایز (۳۷-۴۰) را انتخاب کنید
3. "اضافه کردن به سبد" را کلیک کنید
4. سبد خریدی را باز کنید (آیکون سبد)
5. مقدار و قیمت را تأیید کنید
6. "تکمیل سفارش" را کلیک کنید
7. شماره ردیابی سفارش دریافت می‌کنید (مثال: ORD-ABC123)
```

#### **ج) خروج**

```
بر روی دکمه "خروج" کلیک کنید
→ توکن از حافظه محلی پاک می‌شود
→ به صفحه ورود هدایت می‌شوید
```

---

## 🔐 نقاط پایانی API

### احراز هویت

**ارسال کد OTP**
```http
POST /api/auth/send-otp
Content-Type: application/json

{
  "phone": "09123456789"
}

پاسخ:
{
  "success": true,
  "message": "کد تایید ارسال شد.",
  "data": {
    "expiresIn": 120,
    "resendAfter": 120
  }
}
```

**تأیید کد و صدور توکن**
```http
POST /api/auth/verify-otp
Content-Type: application/json

{
  "firstName": "علی",
  "lastName": "رضایی",
  "phone": "09123456789",
  "code": "123456"
}

پاسخ:
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "firstName": "علی",
      "lastName": "رضایی",
      "phone": "09123456789"
    },
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "isNewUser": true
  }
}
```

**بررسی احراز هویت**
```http
GET /api/auth/verify
Authorization: Bearer {token}

پاسخ:
{
  "success": true,
  "user": {
    "sub": "1",
    "phone": "09123456789"
  }
}
```

### سفارش‌ها (محافظت‌شده)

**ایجاد سفارش**
```http
POST /api/orders
Authorization: Bearer {token}
Content-Type: application/json

{
  "items": [
    {
      "productId": 1,
      "size": "39",
      "price": 450000
    }
  ],
  "total": 450000
}

پاسخ:
{
  "success": true,
  "orderId": "ORD-ABC123DEF456",
  "data": {
    "id": "ORD-ABC123DEF456",
    "user_id": "1",
    "total": 450000,
    "status": "pending",
    "items": [...],
    "created_at": "2026-12-22 15:30:45"
  }
}
```

**دریافت تمام سفارش‌های کاربر**
```http
GET /api/orders
Authorization: Bearer {token}

پاسخ:
{
  "success": true,
  "data": [
    {
      "id": "ORD-ABC123",
      "total": 450000,
      "status": "pending",
      "created_at": "2026-12-22 15:30:45"
    }
  ]
}
```

**دریافت جزئیات سفارش**
```http
GET /api/orders/{orderId}
Authorization: Bearer {token}

پاسخ:
{
  "success": true,
  "data": {
    "id": "ORD-ABC123",
    "user_id": "1",
    "total": 450000,
    "items": [...],
    "status": "pending",
    "created_at": "2026-12-22 15:30:45"
  }
}
```

---

## ⚙️ تنظیمات محیط

فایل `.env` را ایجاد کرده و متغیرهای زیر را تنظیم کنید:

```env
# سرور
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d

# OTP
OTP_SECRET=your-otp-secret-here
OTP_LENGTH=6
OTP_EXPIRES_IN_SECONDS=120

# پایگاه‌داده
DATABASE_PATH=data/store.db

# SMS
SMS_DRIVER=console          # گزینه‌ها: console, kavenegar, mock
SMS_API_KEY=your-api-key    # برای Kavenegar

# Redis (اختیاری)
REDIS_URL=redis://localhost:6379
```

**توجه**: اگر این متغیرها تنظیم نشوند، مقادیر پیش‌فرض استفاده می‌شود.

---

## 📦 محصولات نمونه

```
1. نیم‌بوت مشکی | ۴۵۰,۰۰۰ تومان
2. جردن سفید | ۵۸۰,۰۰۰ تومان
3. بوت بلند زمستانی | ۸۲۰,۰۰۰ تومان
4. کفش طبی | ۳۲۰,۰۰۰ تومان
5. کتونی اسپرت | ۴۵۰,۰۰۰ تومان
6. کفش رسمی | ۶۵۰,۰۰۰ تومان
7. کفش چرم | ۷۲۰,۰۰۰ تومان
8. کفش کتانی | ۲۸۰,۰۰۰ تومان
9. کفش زنانه | ۴۰۰,۰۰۰ تومان
10. کفش کوهنوردی | ۹۰۰,۰۰۰ تومان
```

---

## 🔒 امنیت

✅ **رمزگذاری توکن JWT**
- توکن محتوی شناسه کاربر و شماره تلفن
- انقضای خودکار (۷ روز)

✅ **محافظت درخواست‌ها**
- هر درخواست به `/api/orders` نیاز به توکن دارد
- توکن نامعتبر یا منقضی رد می‌شود

✅ **بررسی مالکیت**
- کاربر فقط سفارش‌های خود را مشاهده می‌کند
- دسترسی به سفارش دیگران مسدود است

✅ **محدودسازی نرخ**
- درخواست‌های OTP با تأخیر ۲ دقیقه‌ای

✅ **اعتبارسنجی ورودی**
- شماره تلفن و نام‌ها تأیید می‌شود
- قیمت‌های سفارش محاسبه‌شده تأیید می‌شود

---

## 💾 پایگاه‌داده

پایگاه‌داده **SQLite** در `data/store.db` ذخیره می‌شود:

### جدول `users`
```sql
- id (INTEGER PRIMARY KEY)
- phone (TEXT UNIQUE)
- firstName (TEXT)
- lastName (TEXT)
- createdAt (DATETIME)
```

### جدول `orders`
```sql
- id (TEXT PRIMARY KEY)
- user_id (INTEGER FOREIGN KEY)
- phone (TEXT)
- items (JSON)
- total (INTEGER)
- status (TEXT: pending/completed/cancelled)
- created_at (DATETIME)
```

---

## 🧪 تست درخواست‌های API

### با cURL

```bash
# ۱. ارسال OTP
curl -X POST http://localhost:3000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"09123456789"}'

# ۲. تأیید OTP (کد را از کنسول سرور دریافت کنید)
curl -X POST http://localhost:3000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "firstName":"علی",
    "lastName":"رضایی",
    "phone":"09123456789",
    "code":"123456"
  }'

# ۳. ایجاد سفارش
curl -X POST http://localhost:3000/api/orders \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "items":[{"productId":1,"size":"39","price":450000}],
    "total":450000
  }'
```

---

## 📁 ساختار پروژه

```
shoe-store-clean/
├── package.json              # وابستگی‌ها
├── .env.example              # متغیرهای محیط نمونه
├── index.html                # صفحه اصلی (ورود)
├── app.js                    # نقطه ورود Node.js
├── style.css                 # سبک‌های کلی
│
├── public/                   # فرانت‌اند
│   ├── index.html            # HTML ورود
│   ├── shop.html             # HTML فروشگاه
│   ├── css/
│   │   ├── tokens.css        # متغیرهای رنگ و فونت
│   │   ├── base.css          # سبک‌های پایه
│   │   ├── layout.css        # طرح‌بندی
│   │   ├── components.css    # اجزاء UI
│   │   └── shop.css          # سبک‌های فروشگاه
│   └── js/
│       ├── main.js           # وارد کننده اصلی
│       ├── config.js         # پیکربندی
│       ├── shop.js           # منطق فروشگاه
│       ├── flow/
│       │   └── registrationFlow.js    # جریان ثبت‌نام
│       ├── services/
│       │   └── api.js        # کلاینت API
│       ├── ui/               # اجزاء رابط‌کاربری
│       │   ├── toast.js
│       │   ├── loading.js
│       │   ├── otpInput.js
│       │   └── countdown.js
│       └── utils/
│           ├── text.js
│           └── validators.js
│
├── server/                   # بک‌اند
│   ├── server.js             # راه‌اندازی سرور
│   ├── app.js                # پیکربندی Express
│   ├── controllers/
│   │   ├── authController.js       # جریان احراز هویت
│   │   └── shopController.js       # جریان سفارش
│   ├── services/
│   │   ├── authService.js          # منطق احراز هویت
│   │   ├── otpService.js           # منطق OTP
│   │   ├── tokenService.js         # JWT
│   │   └── orderService.js         # منطق سفارش
│   ├── repositories/
│   │   ├── userRepository.js       # ذخیره کاربر
│   │   └── orderRepository.js      # ذخیره سفارش
│   ├── middleware/
│   │   ├── authMiddleware.js       # بررسی توکن
│   │   ├── errorHandler.js         # مدیریت خطا
│   │   └── rateLimiters.js         # محدودسازی نرخ
│   ├── routes/
│   │   ├── authRoutes.js           # مسیرهای احراز هویت
│   │   └── shopRoutes.js           # مسیرهای سفارش
│   ├── config/
│   │   └── env.js                  # پیکربندی محیط
│   ├── store/                      # ذخیره‌سازی موقت
│   ├── sms/                        # راانجام‌دهندهای SMS
│   ├── utils/                      # ابزارهای کمکی
│   ├── validators/                 # اعتبارسنجی‌ها
│   └── tests/                      # تست‌ها
│
└── data/                     # پایگاه‌داده (auto-created)
    └── store.db              # فایل SQLite
```

---

## 🐛 عیب‌یابی

### مشکل: کد OTP دریافت نمی‌شود
**راه‌حل**: 
- سرور را بازرسی کنید: `npm start`
- کد در کنسول سرور چاپ می‌شود
- از شماره تلفن صحیح استفاده کنید

### مشکل: توکن نامعتبر است
**راه‌حل**:
- سرور را دوباره شروع کنید
- حافظه محلی مرورگر را پاک کنید (DevTools > Application > Clear Storage)
- دوباره ثبت‌نام کنید

### مشکل: خطای "Database locked"
**راه‌حل**:
- سرور را متوقف کنید
- فایل `data/store.db` را حذف کنید
- سرور را دوباره شروع کنید

---

## 📞 پشتیبانی

برای گزارش مشکل یا پیشنهاد:
- لاگ‌های سرور را بررسی کنید
- کنسول مرورگر را برای خطاهای جلویی بررسی کنید
- متغیرهای محیط را تأیید کنید

---

## 📄 لایسنس

این پروژه برای استفاده شخصی و آموزشی است.

---

**🎉 نسخه ۱.۰ | ۲۲ دسامبر ۱۴۰۵**
