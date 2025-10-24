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
const mongoose_1 = __importDefault(require("mongoose"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb+srv://businessplatform:businessplatform123@cluster0.mongodb.net/businessplatform?retryWrites=true&w=majority';
        await mongoose_1.default.connect(mongoURI);
        console.log('📊 MongoDB connected successfully');
        await initializeData();
    }
    catch (error) {
        console.error('❌ MongoDB connection failed:', error);
    }
};
async function initializeData() {
    try {
        const productCount = await Product.countDocuments();
        const userCount = await User.countDocuments();
        if (productCount === 0) {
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
    }
    catch (error) {
        console.error('❌ Error initializing data:', error);
    }
}
connectDB();
const ProductSchema = new mongoose_1.default.Schema({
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
const ShippingSchema = new mongoose_1.default.Schema({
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
const UserSchema = new mongoose_1.default.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['supplier', 'merchant', 'admin'], default: 'merchant' },
    phone: String,
    isActive: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false },
    lastLogin: Date
}, { timestamps: true });
const Product = mongoose_1.default.model('Product', ProductSchema);
const Shipping = mongoose_1.default.model('Shipping', ShippingSchema);
const User = mongoose_1.default.model('User', UserSchema);
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});
app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(limiter);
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
if (process.env.NODE_ENV === 'development') {
    app.use((0, morgan_1.default)('dev'));
}
else {
    app.use((0, morgan_1.default)('combined'));
}
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
        database: mongoose_1.default.connection.readyState === 1 ? 'connected' : 'disconnected'
    });
});
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
        database: mongoose_1.default.connection.readyState === 1 ? 'connected' : 'disconnected'
    });
});
const generateRequestNumber = (prefix) => {
    const timestamp = Date.now().toString().slice(-6);
    return `${prefix}-2025-${timestamp}`;
};
const calculateShippingCost = (data) => {
    const baseRate = 10;
    const weightMultiplier = 2;
    const expressMultiplier = data.shippingType === 'express' ? 1.5 : data.shippingType === 'overnight' ? 2.5 : 1;
    const weight = data.packageDetails?.weight || 1;
    const cost = (baseRate + (weight * weightMultiplier)) * expressMultiplier;
    return Math.round(cost * 100) / 100;
};
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password, role, phone } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                error: 'Name, email, and password are required'
            });
        }
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                error: 'User already exists with this email'
            });
        }
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        const user = new User({
            name,
            email,
            password: hashedPassword,
            role: role || 'merchant',
            phone
        });
        await user.save();
        const JWT_SECRET = process.env.JWT_SECRET || 'business-platform-secret-2025';
        const token = jsonwebtoken_1.default.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        res.status(201).json({
            success: true,
            token,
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
    }
    catch (error) {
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
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials'
            });
        }
        const isPasswordValid = await bcryptjs_1.default.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials'
            });
        }
        user.lastLogin = new Date();
        await user.save();
        const JWT_SECRET = process.env.JWT_SECRET || 'business-platform-secret-2025';
        const token = jsonwebtoken_1.default.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        res.json({
            success: true,
            token,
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
    }
    catch (error) {
        res.status(500).json({
            success: false,
            error: error.message || 'Server error'
        });
    }
});
app.get('/api/products', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        let query = { isActive: true };
        if (req.query.category) {
            query.category = new RegExp(req.query.category, 'i');
        }
        if (req.query.search) {
            query.$or = [
                { name: new RegExp(req.query.search, 'i') },
                { description: new RegExp(req.query.search, 'i') }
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
    }
    catch (error) {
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
    }
    catch (error) {
        res.status(500).json({
            success: false,
            error: error.message || 'Server error'
        });
    }
});
app.get('/api/shipping', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        let query = {};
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
    }
    catch (error) {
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
    }
    catch (error) {
        res.status(500).json({
            success: false,
            error: error.message || 'Server error'
        });
    }
});
app.get('/api/test', (req, res) => {
    res.json({
        success: true,
        message: 'Backend API is working!',
        timestamp: new Date().toISOString(),
        database: mongoose_1.default.connection.readyState === 1 ? 'connected' : 'disconnected'
    });
});
app.get('/', (req, res) => {
    res.json({
        message: 'Business Platform Backend API',
        version: '1.0.0',
        status: 'Running',
        database: mongoose_1.default.connection.readyState === 1 ? 'connected' : 'disconnected',
        endpoints: {
            health: '/health',
            auth: '/api/auth/*',
            products: '/api/products',
            shipping: '/api/shipping',
            test: '/api/test'
        }
    });
});
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: `Route ${req.originalUrl} not found`
    });
});
app.use((err, req, res, next) => {
    console.error('❌ Error:', err);
    res.status(err.status || 500).json({
        success: false,
        error: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});
app.get('/api/shipments', async (req, res) => {
    try {
        const shipments = await Shipping.find()
            .populate('merchantId', 'name email')
            .populate('driverId', 'name phone')
            .sort({ createdAt: -1 });
        res.json(shipments);
    }
    catch (error) {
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
    }
    catch (error) {
        console.error('Error creating shipment:', error);
        res.status(400).json({ message: 'خطأ في إنشاء الشحنة' });
    }
});
app.put('/api/shipments/:id', async (req, res) => {
    try {
        const shipment = await Shipping.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!shipment) {
            return res.status(404).json({ message: 'الشحنة غير موجودة' });
        }
        res.json(shipment);
    }
    catch (error) {
        console.error('Error updating shipment:', error);
        res.status(400).json({ message: 'خطأ في تحديث الشحنة' });
    }
});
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
    }
    catch (error) {
        console.error('Error fetching analytics:', error);
        res.status(500).json({ message: 'خطأ في الخادم' });
    }
});
app.get('/api/search', async (req, res) => {
    try {
        const { q, type = 'all' } = req.query;
        if (!q) {
            return res.status(400).json({ message: 'محطة البحث مطلوبة' });
        }
        const searchRegex = new RegExp(q.toString(), 'i');
        const results = {};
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
    }
    catch (error) {
        console.error('Error searching:', error);
        res.status(500).json({ message: 'خطأ في البحث' });
    }
});
app.get('/api/notifications', async (req, res) => {
    try {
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
    }
    catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({ message: 'خطأ في الخادم' });
    }
});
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
    }
    catch (error) {
        console.error('Error exporting data:', error);
        res.status(500).json({ message: 'خطأ في تصدير البيانات' });
    }
});
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
        console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`📡 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
        console.log(`🔗 API Base URL: http://localhost:${PORT}/api/v1`);
    });
}
exports.default = app;
