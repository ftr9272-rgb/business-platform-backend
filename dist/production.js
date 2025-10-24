"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const compression_1 = __importDefault(require("compression"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const dotenv_1 = __importDefault(require("dotenv"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'business-platform-secret-2025';
const users = [];
const products = [];
const shipments = [];
app.use((0, helmet_1.default)({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use((0, cors_1.default)({
    origin: '*',
    credentials: false,
    optionsSuccessStatus: 200,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Origin', 'X-Requested-With', 'Accept']
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
app.use((0, compression_1.default)());
app.use((0, morgan_1.default)('combined'));
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests from this IP',
    standardHeaders: true,
    legacyHeaders: false,
});
app.use(limiter);
const generateToken = (user) => {
    return jsonwebtoken_1.default.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
};
const verifyToken = (token) => {
    try {
        return jsonwebtoken_1.default.verify(token, JWT_SECRET);
    }
    catch (error) {
        return null;
    }
};
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: 'غير مصرح - الرجاء تسجيل الدخول'
        });
    }
    const token = authHeader.substring(7);
    const decoded = verifyToken(token);
    if (!decoded) {
        return res.status(401).json({
            success: false,
            message: 'رمز غير صالح أو منتهي الصلاحية'
        });
    }
    req.user = decoded;
    next();
};
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password, role, phone } = req.body;
        if (!name || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: 'جميع الحقول مطلوبة'
            });
        }
        const validRoles = ['merchant', 'supplier', 'shipping_company'];
        if (!validRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'دور المستخدم غير صالح'
            });
        }
        const existingUser = users.find(u => u.email === email);
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'هذا البريد الإلكتروني مستخدم بالفعل'
            });
        }
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        const newUser = {
            id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            name,
            email,
            password: hashedPassword,
            role,
            phone: phone || '',
            isActive: true,
            isVerified: true,
            createdAt: new Date().toISOString()
        };
        users.push(newUser);
        const token = generateToken(newUser);
        const { password: _, ...userWithoutPassword } = newUser;
        res.status(201).json({
            success: true,
            token,
            data: {
                user: userWithoutPassword
            }
        });
    }
    catch (error) {
        console.error('Register error:', error);
        res.status(500).json({
            success: false,
            message: 'حدث خطأ في إنشاء الحساب'
        });
    }
});
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'البريد الإلكتروني وكلمة المرور مطلوبان'
            });
        }
        const user = users.find(u => u.email === email);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'بيانات الاعتماد غير صحيحة'
            });
        }
        const isPasswordValid = await bcryptjs_1.default.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'بيانات الاعتماد غير صحيحة'
            });
        }
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: 'هذا الحساب معطل'
            });
        }
        const token = generateToken(user);
        const { password: _, ...userWithoutPassword } = user;
        res.json({
            success: true,
            token,
            data: {
                user: userWithoutPassword
            }
        });
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'حدث خطأ في تسجيل الدخول'
        });
    }
});
app.get('/api/auth/verify', authMiddleware, (req, res) => {
    const user = users.find(u => u.id === req.user.id);
    if (!user) {
        return res.status(404).json({
            success: false,
            message: 'المستخدم غير موجود'
        });
    }
    const { password: _, ...userWithoutPassword } = user;
    res.json({
        success: true,
        data: {
            user: userWithoutPassword
        }
    });
});
app.get('/api/auth/me', authMiddleware, (req, res) => {
    const user = users.find(u => u.id === req.user.id);
    if (!user) {
        return res.status(404).json({
            success: false,
            message: 'المستخدم غير موجود'
        });
    }
    const { password: _, ...userWithoutPassword } = user;
    res.json({
        success: true,
        data: {
            user: userWithoutPassword
        }
    });
});
app.get('/api/products', (req, res) => {
    res.json({
        success: true,
        data: products
    });
});
app.post('/api/products', authMiddleware, (req, res) => {
    if (req.user.role !== 'supplier') {
        return res.status(403).json({
            success: false,
            message: 'غير مصرح - للموردين فقط'
        });
    }
    const { name, description, price, category, stock } = req.body;
    const newProduct = {
        id: `product_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        supplierId: req.user.id,
        name,
        description,
        price,
        category,
        stock,
        createdAt: new Date().toISOString()
    };
    products.push(newProduct);
    res.status(201).json({
        success: true,
        data: newProduct
    });
});
app.get('/api/marketplace/supplier-offers', (req, res) => {
    res.json({
        success: true,
        data: products
    });
});
app.get('/api/marketplace/merchant-requests', (req, res) => {
    res.json({
        success: true,
        data: []
    });
});
app.get('/api/marketplace/shipping-services', (req, res) => {
    res.json({
        success: true,
        data: shipments
    });
});
app.get('/api/marketplace/exhibitions', (req, res) => {
    res.json({
        success: true,
        data: []
    });
});
app.get('/api/marketplace/stats', (req, res) => {
    res.json({
        success: true,
        data: {
            totalUsers: users.length,
            totalProducts: products.length,
            totalShipments: shipments.length,
            activeSuppliers: users.filter(u => u.role === 'supplier').length,
            activeMerchants: users.filter(u => u.role === 'merchant').length,
            activeShippingCompanies: users.filter(u => u.role === 'shipping_company').length
        }
    });
});
app.get('/api/shipments', (req, res) => {
    res.json({
        success: true,
        data: shipments
    });
});
app.post('/api/shipments', authMiddleware, (req, res) => {
    const shipmentData = req.body;
    const newShipment = {
        id: `shipment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId: req.user.id,
        ...shipmentData,
        status: 'pending',
        createdAt: new Date().toISOString()
    };
    shipments.push(newShipment);
    res.status(201).json({
        success: true,
        data: newShipment
    });
});
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'production',
        database: 'In-Memory',
        stats: {
            users: users.length,
            products: products.length,
            shipments: shipments.length
        }
    });
});
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'production',
        database: 'In-Memory',
        stats: {
            users: users.length,
            products: products.length,
            shipments: shipments.length
        }
    });
});
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'مرحباً بك في Business Platform API',
        version: '2.0.0',
        status: 'Running',
        database: 'In-Memory (Production Ready)',
        endpoints: {
            auth: {
                register: 'POST /api/auth/register',
                login: 'POST /api/auth/login',
                verify: 'GET /api/auth/verify',
                me: 'GET /api/auth/me'
            },
            products: {
                list: 'GET /api/products',
                create: 'POST /api/products'
            },
            marketplace: {
                offers: 'GET /api/marketplace/supplier-offers',
                requests: 'GET /api/marketplace/merchant-requests',
                shipping: 'GET /api/marketplace/shipping-services',
                exhibitions: 'GET /api/marketplace/exhibitions',
                stats: 'GET /api/marketplace/stats'
            },
            shipments: {
                list: 'GET /api/shipments',
                create: 'POST /api/shipments'
            },
            health: 'GET /api/health'
        }
    });
});
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
    });
});
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: 'حدث خطأ في الخادم'
    });
});
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => {
        console.log(`🚀 Business Platform API running on port ${PORT}`);
        console.log(`📍 http://localhost:${PORT}`);
        console.log(`✅ Ready to accept requests`);
    });
}
exports.default = app;
