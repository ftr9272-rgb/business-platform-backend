import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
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
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  optionsSuccessStatus: 200
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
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
    environment: process.env.NODE_ENV || 'development'
  });
});

// Basic API routes
app.get('/api/v1/test', (req, res) => {
  res.json({
    success: true,
    message: 'Backend API is working!',
    timestamp: new Date().toISOString()
  });
});

// Mock authentication endpoints
app.post('/api/v1/auth/register', (req, res) => {
  const { name, email, password, role } = req.body;
  
  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Name, email, and password are required'
    });
  }

  // Mock response
  res.status(201).json({
    success: true,
    token: 'mock-jwt-token-' + Date.now(),
    data: {
      user: {
        id: 'user-' + Date.now(),
        name,
        email,
        role: role || 'merchant',
        isActive: true,
        isVerified: false
      }
    }
  });
});

app.post('/api/v1/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Email and password are required'
    });
  }

  // Mock response
  res.json({
    success: true,
    token: 'mock-jwt-token-' + Date.now(),
    data: {
      user: {
        id: 'user-' + Date.now(),
        name: 'Test User',
        email,
        role: 'supplier',
        isActive: true,
        isVerified: true,
        lastLogin: new Date()
      }
    }
  });
});

// Mock products endpoints
app.get('/api/v1/products', (req, res) => {
  const mockProducts = [
    {
      id: 'prod-1',
      name: 'منتج تجريبي 1',
      description: 'وصف تفصيلي للمنتج التجريبي الأول',
      category: 'الكترونيات',
      price: 150.00,
      currency: 'USD',
      images: ['https://via.placeholder.com/300x300/007bff/ffffff?text=Product+1'],
      inStock: true,
      stockQuantity: 50,
      supplierId: 'supplier-1',
      minimumOrderQuantity: {
        quantity: 1,
        unit: 'piece'
      },
      createdAt: new Date()
    },
    {
      id: 'prod-2',
      name: 'منتج تجريبي 2',
      description: 'وصف تفصيلي للمنتج التجريبي الثاني',
      category: 'منسوجات',
      price: 75.50,
      currency: 'USD',
      images: ['https://via.placeholder.com/300x300/28a745/ffffff?text=Product+2'],
      inStock: true,
      stockQuantity: 100,
      supplierId: 'supplier-2',
      minimumOrderQuantity: {
        quantity: 12,
        unit: 'dozen'
      },
      createdAt: new Date()
    }
  ];

  res.json({
    success: true,
    count: mockProducts.length,
    data: mockProducts
  });
});

app.post('/api/v1/products', (req, res) => {
  const productData = req.body;
  
  if (!productData.name || !productData.description || !productData.price) {
    return res.status(400).json({
      success: false,
      error: 'Name, description, and price are required'
    });
  }

  const newProduct = {
    id: 'prod-' + Date.now(),
    ...productData,
    supplierId: 'supplier-' + Date.now(),
    createdAt: new Date(),
    updatedAt: new Date()
  };

  res.status(201).json({
    success: true,
    data: newProduct
  });
});

// Mock shipping endpoints
app.get('/api/v1/shipping', (req, res) => {
  const mockShipping = [
    {
      id: 'ship-1',
      requestNumber: 'SHIP-2025-000001',
      userId: 'user-1',
      userType: 'supplier',
      status: 'pending',
      estimatedCost: 25.00,
      currency: 'USD',
      shippingType: 'standard',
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
      createdAt: new Date()
    }
  ];

  res.json({
    success: true,
    count: mockShipping.length,
    data: mockShipping
  });
});

app.post('/api/v1/shipping', (req, res) => {
  const shippingData = req.body;
  
  const newShipping = {
    id: 'ship-' + Date.now(),
    requestNumber: `SHIP-2025-${String(Date.now()).slice(-6)}`,
    userId: 'user-' + Date.now(),
    ...shippingData,
    status: 'pending',
    estimatedCost: calculateMockShippingCost(shippingData),
    createdAt: new Date(),
    updatedAt: new Date()
  };

  res.status(201).json({
    success: true,
    data: newShipping
  });
});

// Helper function for mock shipping cost calculation
function calculateMockShippingCost(data: any): number {
  const baseRate = 10;
  const weightMultiplier = 2;
  const expressMultiplier = data.shippingType === 'express' ? 1.5 : 1;
  
  const weight = data.packageDetails?.weight || 1;
  const cost = (baseRate + (weight * weightMultiplier)) * expressMultiplier;
  
  return Math.round(cost * 100) / 100;
}

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Business Platform Backend API',
    version: '1.0.0',
    status: 'Running',
    endpoints: {
      health: '/health',
      auth: '/api/v1/auth/*',
      products: '/api/v1/products',
      shipping: '/api/v1/shipping',
      test: '/api/v1/test'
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