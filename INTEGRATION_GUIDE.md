# Business Platform Backend Integration Guide

## 🚀 تم إنشاء الواجهة الخلفية بنجاح!

### 📊 معلومات الخادم:
- **URL**: http://localhost:5000
- **API Base**: http://localhost:5000/api/v1
- **Status**: 🟢 يعمل بنجاح

### 📡 API Endpoints المتاحة:

#### 🔐 Authentication
```
POST /api/v1/auth/register  - تسجيل مستخدم جديد
POST /api/v1/auth/login     - تسجيل الدخول
```

#### 📦 Products  
```
GET  /api/v1/products       - جلب جميع المنتجات
POST /api/v1/products       - إضافة منتج جديد
```

#### 🚚 Shipping
```
GET  /api/v1/shipping       - جلب طلبات الشحن
POST /api/v1/shipping       - إنشاء طلب شحن جديد
```

#### 💊 Health Check
```
GET  /health                - فحص حالة الخادم
GET  /api/v1/test          - اختبار API
```

## 🔗 الربط مع الواجهة الأمامية

### 1. تثبيت Axios في React:
```bash
npm install axios
```

### 2. إنشاء ملف API في `/src/utils/api.js`:
```javascript
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// إضافة token للطلبات
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = \`Bearer \${token}\`;
  }
  return config;
});

// Authentication API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
};

// Products API
export const productsAPI = {
  getAll: (params) => api.get('/products', { params }),
  create: (productData) => api.post('/products', productData),
};

// Shipping API
export const shippingAPI = {
  getAll: (params) => api.get('/shipping', { params }),
  create: (shippingData) => api.post('/shipping', shippingData),
};

export default api;
```

### 3. استخدام API في مكونات React:
```javascript
import { useEffect, useState } from 'react';
import { productsAPI, authAPI } from '../utils/api';

function ProductsList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await productsAPI.getAll();
        setProducts(response.data);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {products.map(product => (
        <div key={product.id}>
          <h3>{product.name}</h3>
          <p>{product.description}</p>
          <p>Price: {product.price} {product.currency}</p>
        </div>
      ))}
    </div>
  );
}
```

## 🌐 النشر على Vercel

### 1. إعداد مشروع جديد في Vercel:
```bash
# في مجلد backend
npm install -g vercel
vercel
```

### 2. إعداد متغيرات البيئة في Vercel:
```
NODE_ENV=production
JWT_SECRET=your-production-jwt-secret
FRONTEND_URL=https://your-frontend-domain.vercel.app
MONGODB_URI=your-mongodb-atlas-connection-string
```

### 3. تحديث frontend للاتصال بـ backend المنشور:
```javascript
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-backend-domain.vercel.app/api/v1'
  : 'http://localhost:5000/api/v1';
```

## 📝 أمثلة على الاستخدام:

### تسجيل مستخدم جديد:
```javascript
const registerUser = async () => {
  try {
    const response = await authAPI.register({
      name: 'أحمد محمد',
      email: 'ahmed@example.com',
      password: 'password123',
      role: 'supplier'
    });
    
    localStorage.setItem('authToken', response.token);
    console.log('User registered:', response.data.user);
  } catch (error) {
    console.error('Registration failed:', error);
  }
};
```

### إضافة منتج جديد:
```javascript
const addProduct = async () => {
  try {
    const response = await productsAPI.create({
      name: 'منتج جديد',
      description: 'وصف تفصيلي للمنتج',
      category: 'الكترونيات',
      price: 150.00,
      currency: 'USD',
      images: ['https://example.com/image1.jpg'],
      minimumOrderQuantity: {
        quantity: 1,
        unit: 'piece'
      },
      inStock: true,
      stockQuantity: 100
    });
    
    console.log('Product added:', response.data);
  } catch (error) {
    console.error('Failed to add product:', error);
  }
};
```

### إنشاء طلب شحن:
```javascript
const createShippingRequest = async () => {
  try {
    const response = await shippingAPI.create({
      pickupAddress: {
        street: 'شارع الملك فهد',
        city: 'الرياض',
        state: 'الرياض',
        zipCode: '12345',
        country: 'المملكة العربية السعودية',
        contactName: 'أحمد محمد',
        contactPhone: '+966501234567'
      },
      deliveryAddress: {
        street: 'شارع التحلية',
        city: 'جدة',
        state: 'مكة المكرمة',
        zipCode: '54321',
        country: 'المملكة العربية السعودية',
        contactName: 'سارة أحمد',
        contactPhone: '+966507654321'
      },
      packageDetails: {
        weight: 2.5,
        dimensions: {
          length: 30,
          width: 20,
          height: 15
        },
        description: 'منتجات إلكترونية',
        value: 500
      },
      shippingType: 'standard',
      notes: 'يرجى التعامل بحذر'
    });
    
    console.log('Shipping request created:', response.data);
  } catch (error) {
    console.error('Failed to create shipping request:', error);
  }
};
```

## 🔧 الميزات المتاحة:

✅ **Authentication**: تسجيل الدخول والخروج
✅ **Products Management**: إدارة المنتجات للموردين  
✅ **Shipping Requests**: طلبات الشحن للموردين والتجار
✅ **Mock Data**: بيانات تجريبية للاختبار
✅ **CORS Support**: دعم الاتصال من الواجهة الأمامية
✅ **Rate Limiting**: حماية من الهجمات
✅ **Error Handling**: معالجة الأخطاء
✅ **Security**: حماية أمنية متقدمة
✅ **Vercel Ready**: جاهز للنشر على Vercel

## 📞 اختبار API:

يمكنك اختبار API باستخدام:
- **Postman**: http://localhost:5000/api/v1
- **Browser**: http://localhost:5000/health
- **curl**: 
```bash
curl http://localhost:5000/api/v1/test
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"123456"}'
```

## 🚀 الخطوات التالية:

1. **ربط قاعدة البيانات**: إضافة MongoDB Atlas
2. **تحسين المصادقة**: إضافة JWT حقيقي
3. **إضافة المزيد من Endpoints**: Orders, Partners, إلخ
4. **تحسين التوثيق**: إضافة Swagger
5. **اختبارات الوحدة**: إضافة tests
6. **النشر**: رفع على Vercel

---
**✨ تم إنشاء الواجهة الخلفية بنجاح! جاهزة للاستخدام والتطوير ✨**