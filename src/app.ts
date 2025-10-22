import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// MongoDB Connection
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb+srv://businessplatform:businessplatform123@cluster0.mongodb.net/businessplatform?retryWrites=true&w=majority';
    await mongoose.connect(mongoURI);
    console.log('📊 MongoDB connected successfully');
    
    // إضافة بيانات تجريبية عند الاتصال الأول
    await initializeData();
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    // Continue with mock data if DB fails
  }
};

// Function to initialize sample data
async function initializeData() {
  try {
    // Check if data already exists
    const productCount = await Product.countDocuments();
    const userCount = await User.countDocuments();
    
    if (productCount === 0) {
      // Add sample products
      const sampleProducts = [
        {
          name: 'لابتوب ديل XPS 13',
          description: 'لابتوب متطور للأعمال والدراسة',
          price: 1200,
          category: 'إلكترونيات',
          inStock: true,
          supplierId: 'sample-supplier-1'
        },
        {
          name: 'هاتف آيفون 15',
          description: 'أحدث هواتف آبل الذكية',
          price: 999,
          category: 'إلكترونيات',
          inStock: true,
          supplierId: 'sample-supplier-2'
        },
        {
          name: 'كتاب البرمجة الحديثة',
          description: 'دليل شامل لتعلم البرمجة',
          price: 45,
          category: 'كتب',
          inStock: true,
          supplierId: 'sample-supplier-3'
        }
      ];
      
      await Product.insertMany(sampleProducts);
      console.log('✅ Sample products added');
    }
    
    if (userCount === 0) {
      // Add sample users
      const sampleUsers = [
        {
          name: 'أحمد محمد',
          email: 'ahmed@example.com',
          password: 'hashed-password-123',
          role: 'merchant'
        },
        {
          name: 'سارة علي',
          email: 'sara@example.com',
          password: 'hashed-password-456',
          role: 'supplier'
        },
        {
          name: 'محمد خالد',
          email: 'mohamed@example.com',
          password: 'hashed-password-789',
          role: 'shipping_company'
        }
      ];
      
      await User.insertMany(sampleUsers);
      console.log('✅ Sample users added');
    }
    
    // Add sample shipments
    const shipmentCount = await Shipping.countDocuments();
    if (shipmentCount === 0) {
      const sampleShipments = [
        {
          merchantId: 'sample-merchant-1',
          pickupAddress: 'الرياض، السعودية',
          deliveryAddress: 'جدة، السعودية',
          packageWeight: 2.5,
          status: 'pending',
          shippingType: 'standard',
          cost: 25,
          currency: 'SAR'
        },
        {
          merchantId: 'sample-merchant-2',
          pickupAddress: 'دبي، الإمارات',
          deliveryAddress: 'أبوظبي، الإمارات',
          packageWeight: 1.0,
          status: 'delivered',
          shippingType: 'express',
          cost: 35,
          currency: 'AED'
        }
      ];
      
      await Shipping.insertMany(sampleShipments);
      console.log('✅ Sample shipments added');
    }
    
  } catch (error) {
    console.error('❌ Error initializing data:', error);
  }
}

// Connect to database
connectDB();

// MongoDB Schemas
const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  images: [String],
  minimumOrderQuantity: {
    quantity: Number,
    unit: String
  },
  inStock: { type: Boolean, default: true },
  stockQuantity: { type: Number, default: 0 },
  supplierId: String,
  tags: [String],
  isActive: { type: Boolean, default: true },
  views: { type: Number, default: 0 }
}, { timestamps: true });

const ShippingSchema = new mongoose.Schema({
  requestNumber: { type: String, unique: true },
  userId: String,
  userType: { type: String, enum: ['supplier', 'merchant'] },
  pickupAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
    contactName: String,
    contactPhone: String
  },
  deliveryAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
    contactName: String,
    contactPhone: String
  },
  packageDetails: {
    weight: Number,
    dimensions: {
      length: Number,
      width: Number,
      height: Number
    },
    description: String,
    value: Number
  },
  shippingType: { type: String, enum: ['standard', 'express', 'overnight'], default: 'standard' },
  status: { type: String, enum: ['pending', 'confirmed', 'picked_up', 'in_transit', 'delivered', 'cancelled'], default: 'pending' },
  estimatedCost: Number,
  actualCost: Number,
  currency: { type: String, default: 'USD' },
  trackingNumber: String,
  notes: String
}, { timestamps: true });

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['supplier', 'merchant', 'admin'], default: 'merchant' },
  phone: String,
  isActive: { type: Boolean, default: true },
  isVerified: { type: Boolean, default: false },
  lastLogin: Date
}, { timestamps: true });

// Models
const Product = mongoose.model('Product', ProductSchema);
const Shipping = mongoose.model('Shipping', ShippingSchema);
const User = mongoose.model('User', UserSchema);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(limiter);

// CORS configuration
app.use(cors({
  origin: '*', // السماح لجميع المصادر مؤقتاً للاختبار
  credentials: false,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Origin', 'X-Requested-With', 'Accept']
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(compression());

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Health check with /api prefix
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Helper functions
const generateRequestNumber = (prefix: string) => {
  const timestamp = Date.now().toString().slice(-6);
  return `${prefix}-2025-${timestamp}`;
};

const calculateShippingCost = (data: any): number => {
  const baseRate = 10;
  const weightMultiplier = 2;
  const expressMultiplier = data.shippingType === 'express' ? 1.5 : data.shippingType === 'overnight' ? 2.5 : 1;
  const weight = data.packageDetails?.weight || 1;
  const cost = (baseRate + (weight * weightMultiplier)) * expressMultiplier;
  return Math.round(cost * 100) / 100;
};

// Authentication endpoints
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Name, email, and password are required'
      });
    }

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'User already exists with this email'
      });
    }

    // Create user
    const user = new User({
      name,
      email,
      password, // In production, hash this
      role: role || 'merchant',
      phone
    });

    await user.save();

    res.status(201).json({
      success: true,
      token: 'jwt-token-' + Date.now(),
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          isActive: user.isActive,
          isVerified: user.isVerified
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Server error'
    });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required'
      });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user || user.password !== password) { // In production, compare hashed passwords
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    res.json({
      success: true,
      token: 'jwt-token-' + Date.now(),
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          isActive: user.isActive,
          isVerified: user.isVerified,
          lastLogin: user.lastLogin
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Server error'
    });
  }
});

// Products endpoints
app.get('/api/products', async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    let query: any = { isActive: true };

    if (req.query.category) {
      query.category = new RegExp(req.query.category as string, 'i');
    }

    if (req.query.search) {
      query.$or = [
        { name: new RegExp(req.query.search as string, 'i') },
        { description: new RegExp(req.query.search as string, 'i') }
      ];
    }

    const products = await Product.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Product.countDocuments(query);

    res.json({
      success: true,
      count: products.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      data: products
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Server error'
    });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const productData = req.body;
    
    if (!productData.name || !productData.description || !productData.price) {
      return res.status(400).json({
        success: false,
        error: 'Name, description, and price are required'
      });
    }

    const product = new Product({
      ...productData,
      supplierId: 'supplier-' + Date.now()
    });

    await product.save();

    res.status(201).json({
      success: true,
      data: product
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Server error'
    });
  }
});

// Shipping endpoints
app.get('/api/shipping', async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    let query: any = {};

    if (req.query.status) {
      query.status = req.query.status;
    }

    const shippingRequests = await Shipping.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Shipping.countDocuments(query);

    res.json({
      success: true,
      count: shippingRequests.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      data: shippingRequests
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Server error'
    });
  }
});

app.post('/api/shipping', async (req, res) => {
  try {
    const shippingData = req.body;
    
    const estimatedCost = calculateShippingCost(shippingData);
    
    const shipping = new Shipping({
      ...shippingData,
      requestNumber: generateRequestNumber('SHIP'),
      userId: 'user-' + Date.now(),
      estimatedCost
    });

    await shipping.save();

    res.status(201).json({
      success: true,
      data: shipping
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Server error'
    });
  }
});

// Test endpoints
app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'Backend API is working!',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Business Platform Backend API',
    version: '1.0.0',
    status: 'Running',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    endpoints: {
      health: '/health',
      auth: '/api/auth/*',
      products: '/api/products',
      shipping: '/api/shipping',
      test: '/api/test'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.originalUrl} not found`
  });
});

// Error handling middleware
app.use((err: any, req: any, res: any, next: any) => {
  console.error('❌ Error:', err);
  
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// إضافة Shipping Management API
app.get('/api/shipments', async (req, res) => {
  try {
    const shipments = await Shipping.find()
      .populate('merchantId', 'name email')
      .populate('driverId', 'name phone')
      .sort({ createdAt: -1 });
    res.json(shipments);
  } catch (error) {
    console.error('Error fetching shipments:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

app.post('/api/shipments', async (req, res) => {
  try {
    const shipment = new Shipping({
      ...req.body,
      status: 'pending'
    });
    await shipment.save();
    res.status(201).json(shipment);
  } catch (error) {
    console.error('Error creating shipment:', error);
    res.status(400).json({ message: 'خطأ في إنشاء الشحنة' });
  }
});

app.put('/api/shipments/:id', async (req, res) => {
  try {
    const shipment = await Shipping.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!shipment) {
      return res.status(404).json({ message: 'الشحنة غير موجودة' });
    }
    res.json(shipment);
  } catch (error) {
    console.error('Error updating shipment:', error);
    res.status(400).json({ message: 'خطأ في تحديث الشحنة' });
  }
});

// إضافة Analytics API
app.get('/api/analytics/dashboard', async (req, res) => {
  try {
    const [totalProducts, totalUsers, totalShipments] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments(),
      Shipping.countDocuments()
    ]);

    const recentProducts = await Product.find()
      .sort({ createdAt: -1 })
      .limit(5);

    const pendingShipments = await Shipping.countDocuments({ status: 'pending' });
    const completedShipments = await Shipping.countDocuments({ status: 'delivered' });

    res.json({
      stats: {
        totalProducts,
        totalUsers,
        totalShipments,
        pendingShipments,
        completedShipments
      },
      recentProducts
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

// إضافة Search API
app.get('/api/search', async (req, res) => {
  try {
    const { q, type = 'all' } = req.query;
    
    if (!q) {
      return res.status(400).json({ message: 'محطة البحث مطلوبة' });
    }

    const searchRegex = new RegExp(q.toString(), 'i');
    const results: any = {};

    if (type === 'all' || type === 'products') {
      results.products = await Product.find({
        $or: [
          { name: searchRegex },
          { description: searchRegex },
          { category: searchRegex }
        ]
      }).limit(10);
    }

    if (type === 'all' || type === 'users') {
      results.users = await User.find({
        $or: [
          { name: searchRegex },
          { email: searchRegex }
        ]
      }).select('-password').limit(10);
    }

    if (type === 'all' || type === 'shipments') {
      results.shipments = await Shipping.find({
        status: searchRegex
      }).limit(10);
    }

    res.json(results);
  } catch (error) {
    console.error('Error searching:', error);
    res.status(500).json({ message: 'خطأ في البحث' });
  }
});

// إضافة Notifications API
app.get('/api/notifications', async (req, res) => {
  try {
    // محاكاة الإشعارات من البيانات الموجودة
    const recentProducts = await Product.find()
      .sort({ createdAt: -1 })
      .limit(3)
      .select('name createdAt');

    const pendingShipments = await Shipping.find({ status: 'pending' })
      .limit(3)
      .select('createdAt');

    const notifications = [
      ...recentProducts.map(product => ({
        id: product._id,
        type: 'product',
        title: 'منتج جديد',
        message: `تم إضافة منتج جديد: ${product.name}`,
        createdAt: product.createdAt,
        read: false
      })),
      ...pendingShipments.map(shipment => ({
        id: shipment._id,
        type: 'shipment',
        title: 'شحنة في الانتظار',
        message: `شحنة جديدة بحاجة للمعالجة`,
        createdAt: shipment.createdAt,
        read: false
      }))
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json(notifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

// إضافة Export Data API
app.get('/api/export/:type', async (req, res) => {
  try {
    const { type } = req.params;
    let data = [];

    switch (type) {
      case 'products':
        data = await Product.find().select('-__v');
        break;
      case 'users':
        data = await User.find().select('-password -__v');
        break;
      case 'shipments':
        data = await Shipping.find().select('-__v');
        break;
      default:
        return res.status(400).json({ message: 'نوع التصدير غير صحيح' });
    }

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=${type}_export.json`);
    res.json(data);
  } catch (error) {
    console.error('Error exporting data:', error);
    res.status(500).json({ message: 'خطأ في تصدير البيانات' });
  }
});

// Start server
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`📡 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
    console.log(`🔗 API Base URL: http://localhost:${PORT}/api/v1`);
  });
}

// Export for Vercel
export default app;
