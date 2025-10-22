# Business Platform Backend API

🚀 **واجهة خلفية متكاملة لمنصة الأعمال - إدارة الموردين والتجار**

## 📋 نظرة عامة

هذه واجهة خلفية RESTful API مبنية بـ Node.js و Express و TypeScript و MongoDB، مصممة للعمل مع منصة الأعمال التي تربط بين الموردين والتجار.

## ✨ الميزات الرئيسية

### 🔐 المصادقة والتخويل
- تسجيل وتسجيل دخول المستخدمين
- JWT Token authentication
- Role-based authorization (Supplier, Merchant, Admin)
- تحديث كلمة المرور والملف الشخصي

### 📦 إدارة المنتجات
- إضافة وتعديل وحذف المنتجات (للموردين)
- البحث والفلترة المتقدمة
- رفع الصور وإدارة المحتوى
- تحديد الحد الأدنى للطلبات ووحدات البيع
- تتبع المشاهدات والإحصائيات

### 🚚 إدارة الشحن
- طلبات الشحن للموردين والتجار
- حساب تكلفة الشحن تلقائياً
- تتبع الشحنات والحالة
- إدارة عناوين الاستلام والتسليم

### 👥 إدارة المستخدمين
- ملفات المستخدمين التفصيلية
- إدارة الحسابات والصلاحيات
- إحصائيات المستخدمين والأنشطة

## 🛠 التقنيات المستخدمة

- **Backend Framework**: Express.js with TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Express Validator
- **Security**: Helmet, CORS, Rate Limiting
- **Deployment**: Vercel-ready configuration
- **Development**: Nodemon, Hot reload

## 📁 هيكل المشروع

```
backend/
├── src/
│   ├── controllers/     # معالجات الطلبات
│   ├── middleware/      # Middleware functions
│   ├── models/         # نماذج قاعدة البيانات
│   ├── routes/         # مسارات API
│   ├── types/          # TypeScript types
│   ├── utils/          # وظائف مساعدة
│   └── index.ts        # نقطة دخول التطبيق
├── dist/               # ملفات JavaScript المترجمة
├── package.json
├── tsconfig.json
├── vercel.json         # إعدادات Vercel
└── .env.example        # متغيرات البيئة النموذجية
```

## 🚀 البدء السريع

### المتطلبات
- Node.js (18.x أو أحدث)
- MongoDB (محلي أو MongoDB Atlas)
- npm أو yarn

### التثبيت

1. **نسخ وتثبيت المتطلبات:**
\`\`\`bash
cd backend
npm install
\`\`\`

2. **إعداد متغيرات البيئة:**
\`\`\`bash
cp .env.example .env
\`\`\`

3. **تحديث ملف .env بالقيم الخاصة بك:**
\`\`\`env
NODE_ENV=development
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
FRONTEND_URL=http://localhost:5173
\`\`\`

4. **تشغيل الخادم:**
\`\`\`bash
# التطوير
npm run dev

# الإنتاج
npm run build
npm start
\`\`\`

## 📡 API Endpoints

### 🔐 المصادقة
- \`POST /api/v1/auth/register\` - تسجيل مستخدم جديد
- \`POST /api/v1/auth/login\` - تسجيل الدخول
- \`GET /api/v1/auth/me\` - بيانات المستخدم الحالي
- \`PUT /api/v1/auth/updatedetails\` - تحديث البيانات
- \`PUT /api/v1/auth/updatepassword\` - تغيير كلمة المرور

### 📦 المنتجات
- \`GET /api/v1/products\` - جلب جميع المنتجات
- \`GET /api/v1/products/:id\` - جلب منتج واحد
- \`POST /api/v1/products\` - إضافة منتج جديد (للموردين)
- \`PUT /api/v1/products/:id\` - تحديث منتج
- \`DELETE /api/v1/products/:id\` - حذف منتج

### 🚚 الشحن
- \`GET /api/v1/shipping\` - جلب طلبات الشحن
- \`POST /api/v1/shipping\` - إنشاء طلب شحن جديد
- \`GET /api/v1/shipping/:id\` - تفاصيل طلب شحن
- \`PUT /api/v1/shipping/:id\` - تحديث طلب شحن
- \`DELETE /api/v1/shipping/:id\` - إلغاء طلب شحن
- \`GET /api/v1/shipping/:id/track\` - تتبع الشحنة

### 👥 المستخدمين (Admin only)
- \`GET /api/v1/users\` - جلب جميع المستخدمين
- \`GET /api/v1/users/:id\` - بيانات مستخدم محدد
- \`PUT /api/v1/users/:id\` - تحديث مستخدم
- \`DELETE /api/v1/users/:id\` - حذف مستخدم

## 🔒 الأمان

- **Rate Limiting**: حماية من الهجمات المتكررة
- **Helmet**: حماية HTTP headers
- **CORS**: تحكم في الوصول من النطاقات
- **Input Validation**: التحقق من صحة البيانات
- **Password Hashing**: تشفير كلمات المرور بـ bcrypt
- **JWT Authentication**: مصادقة آمنة بـ tokens

## 📊 قاعدة البيانات

### نماذج البيانات:
- **Users**: معلومات المستخدمين والمصادقة
- **Products**: كتالوج المنتجات والتفاصيل
- **Orders**: طلبات الشراء والمعاملات
- **Shipping**: طلبات الشحن والتتبع
- **Partners**: شركاء الموردين

## 🌐 النشر على Vercel

1. **ربط المشروع بـ GitHub**
2. **إنشاء مشروع جديد في Vercel**
3. **إعداد متغيرات البيئة في لوحة Vercel**
4. **النشر التلقائي عند كل push**

### متغيرات البيئة المطلوبة للإنتاج:
\`\`\`
NODE_ENV=production
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_production_jwt_secret
FRONTEND_URL=https://your-frontend-domain.vercel.app
\`\`\`

## 🔗 الربط مع الواجهة الأمامية

### إعداد Axios في React:
\`\`\`javascript
// api.js
import axios from 'axios';

const API = axios.create({
  baseURL: process.env.NODE_ENV === 'production' 
    ? 'https://your-backend-domain.vercel.app/api/v1'
    : 'http://localhost:5000/api/v1'
});

// إضافة token للطلبات
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = \`Bearer \${token}\`;
  }
  return config;
});

export default API;
\`\`\`

## 📈 الميزات المستقبلية

- [ ] إشعارات في الوقت الفعلي (WebSocket)
- [ ] تحليلات وتقارير متقدمة
- [ ] نظام الدفع المتكامل
- [ ] إدارة المخزون المتقدمة
- [ ] API للتطبيقات المحمولة
- [ ] نظام التقييمات والمراجعات
- [ ] دعم متعدد اللغات
- [ ] نظام الإشعارات البريدية

## 🤝 المساهمة

نرحب بالمساهمات! يرجى:
1. Fork المشروع
2. إنشاء feature branch
3. Commit التغييرات
4. Push للـ branch
5. إنشاء Pull Request

## 📞 الدعم

لأي استفسارات أو مشاكل:
- إنشاء issue في GitHub
- التواصل مع فريق التطوير
- مراجعة الوثائق

---

**تم تطوير هذا المشروع بـ ❤️ لدعم رواد الأعمال والموردين في المنطقة العربية**